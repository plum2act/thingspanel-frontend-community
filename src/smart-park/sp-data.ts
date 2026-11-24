/**
 * [yaems] SmartPark 数据层
 *
 * 全部指标通过后端 API 获取;无法获取或计算的显示 NA(common.na)。
 *
 * 数据源:
 *  - /device/telemetry/latest   全部设备最新遥测(电流/功率/功率因数/电能/油温)
 *  - /telemetry/datas/statistic 历史聚合(24h 功率趋势)
 *  - /alarm/device/counts       告警设备计数
 *  - /alarm/info                告警列表(事件滚动)
 *
 * 指标匹配规则:遥测项按 label/key 宽松匹配(兼容中英文 data_identifier 命名)。
 * 无数据源的指标(碳排/需量利用率/峰谷费率/变压器额定容量类)固定为 null → NA。
 */
import { reactive } from 'vue'
// 注意:直接引具体文件,不走 '@/service/api' barrel——
// barrel 会拉进 management.adapter → @/router,在独立 popup 入口下产生
// "Cannot access 'layouts' before initialization" 循环依赖错误
import { getLatestTelemetryData, getAlarmCount } from '@/service/api/system-data'
import { infoList } from '@/service/api/alarm'
import { telemetryDataHistoryList } from '@/service/api/device'

/** provide/inject key(子模块注入数据层状态) */
export const SP_STATE_KEY: symbol = Symbol('sp-state')

// ==================== 类型 ====================

export interface TelemetryItem {
  key: string
  label: string | null
  unit: string | null
  value: any
}

export interface DeviceTelemetry {
  device_id: string
  device_name: string
  is_online: number
  telemetry_data: TelemetryItem[]
}

export interface Metric {
  /** null 表示无数据 → 显示 NA */
  val: number | string | null
  unit: string
  /** 数据来源说明(协议出处,仅展示) */
  src?: string
}

export interface TransformerState {
  name: string
  online: boolean
  oilTemp: number | null
  oilPressure: number | null
  loadRate: number | null // 需变压器额定容量参数,固定 NA
}

export interface FeederState {
  name: string
  current: number | null
  online: boolean
}

export interface AlarmEvent {
  time: string
  source: string
  content: string
  level: 'high' | 'mid' | 'low' | 'unknown'
}

export interface DeviceOption {
  id: string
  name: string
  isTf: boolean
  online: boolean
}

export interface SpState {
  loading: boolean
  updatedAt: string
  error: string | null
  // 设备选择(''=全部;选中后所有指标按该设备过滤重算)
  selectedDevice: string
  deviceOptions: DeviceOption[]
  // KPI
  todayEnergy: Metric // 今日总用电量:正向有功电能 00-01-00-00(需历史差值,聚合失败→NA)
  peakDemand: Metric // 今日高峰需量:功率曲线聚合(失败→NA)
  realPower: Metric // 实时总有功功率:遥测 totp/总有功
  powerFactor: Metric // 综合功率因数:遥测
  carbon: Metric // 今日碳排:无碳排因子配置,固定 NA
  events: Metric // 今日告警/停电事件:告警计数
  demandNow: Metric // 当前有功需量:装置召测值(max_demand_total,645 02-80-00-04)
  // 设备状态
  transformers: TransformerState[]
  feeders: FeederState[]
  // 24h 趋势(功率,每小时聚合),null=NA
  trend: { hours: string[]; values: number[] } | null
  // 事件
  alarms: AlarmEvent[]
}

const NA: Metric = { val: null, unit: '' }

export function createSpState(): SpState {
  return reactive({
    loading: false,
    updatedAt: '',
    error: null,
    selectedDevice: '',
    deviceOptions: [],
    todayEnergy: { ...NA, unit: 'kWh', src: '645 00-01-00-00' },
    peakDemand: { ...NA, unit: 'kW', src: '645 02-80-00-04' },
    realPower: { ...NA, unit: 'kW', src: 'totp' },
    powerFactor: { ...NA, src: '645 02-01-06-00' },
    carbon: { ...NA, unit: 'tCO₂', src: '—' }, // 无碳排因子
    events: { ...NA, unit: '起', src: '/alarm/device/counts' },
    demandNow: { ...NA, unit: 'kW', src: 'max_demand_total' },
    transformers: [],
    feeders: [],
    trend: null,
    alarms: []
  })
}

// ==================== 遥测匹配规则 ====================

/** 从遥测项列表中按规则取数值 */
function pickMetric(items: TelemetryItem[], patterns: RegExp[]): { val: number | null; unit: string } {
  for (const p of patterns) {
    const hit = items.find(it => p.test(`${it.label || ''}|${it.key}`))
    if (hit) {
      const v = Number(hit.value)
      if (!Number.isNaN(v) && hit.value !== null && hit.value !== '') {
        return { val: v, unit: hit.unit || '' }
      }
    }
  }
  return { val: null, unit: '' }
}

// 总有功功率: label/key 含"总有功"/totp/total active/p_total
const RE_REAL_POWER = [/总有功/, /totp/i, /total.?active/i, /^p_total$/i, /^p$/i]
// 功率因数
const RE_POWER_FACTOR = [/功率因数/, /^totpf$/i, /power.?factor/i, /^pf$/i]
// 平均电流/相电流(取第一个命中:优先"平均")
const RE_CURRENT = [/平均电流/, /iavg/i, /ia\b|ib\b|ic\b/i, /电流/]
// 正向有功电能
const RE_ENERGY = [/正向有功.*电能/, /正向有功总/, /e_?fwd/i, /^energy.*fwd/i]
// 需量(装置召测值,645 02-80-00-04)
const RE_DEMAND = [/总最大需量/, /max_demand/i, /有功需量/]
// 油温(油浸变压器装置)
const RE_OIL_TEMP = [/油温/, /油顶温度/, /t_?oil/i, /oil.?temp/i]
// 油箱压力
const RE_OIL_PRESSURE = [/油箱压力/, /油压/, /p_?tank/i, /tank.?pressure/i]

/** 功率单位换算:遥测原始单位 W/var/VA → kW/kvar/kVA(÷1000);已是千进制则原样返回 */
function toKilo(val: number, unit: string): { val: number; unit: string } {
  const u = (unit || '').toLowerCase()
  if (u === 'w') return { val: val / 1000, unit: 'kW' }
  if (u === 'var') return { val: val / 1000, unit: 'kvar' }
  if (u === 'va') return { val: val / 1000, unit: 'kVA' }
  if (!u) return { val, unit: 'kW' } // 无单位默认按千瓦计(演示数据约定)
  return { val, unit }
}

/** 设备是否油浸变压器监测装置(按名称) */
function isTransformer(name: string): boolean {
  const n = (name || '').toUpperCase()
  return n.includes('OIL') || name.includes('油浸') || name.includes('油变')
}

/** 数值保留 n 位小数,千分位 */
export function fmtNum(v: number | null, digits = 1): string {
  if (v === null || Number.isNaN(v)) return ''
  return v.toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

// ==================== 拉取与计算 ====================

/** 主刷新:全部数据源 */
export async function refreshSpData(state: SpState): Promise<void> {
  state.loading = true
  state.error = null

  // 并行拉取(失败互不影响)
  await Promise.allSettled([
    loadTelemetry(state),
    loadAlarms(state),
    loadTrend(state),
    loadTodayEnergy(state)
  ])

  state.loading = false
  state.updatedAt = new Date().toLocaleTimeString()
}

// 设备原始数据缓存(切换变压器下拉时零请求秒切)
let cachedDevices: DeviceTelemetry[] = []

/** 当前生效设备范围:选中单台 → 只看该台;'' → 全部 */
function targetDevices(state: SpState): DeviceTelemetry[] {
  return state.selectedDevice
    ? cachedDevices.filter(d => d.device_id === state.selectedDevice)
    : cachedDevices
}

/**
 * 切换设备下拉:同步重算实时指标(缓存),异步重拉趋势/用电量聚合。
 */
export async function setSelectedDevice(state: SpState, deviceId: string): Promise<void> {
  if (state.selectedDevice === deviceId) return
  state.selectedDevice = deviceId
  computeMetrics(state)
  state.trend = null
  state.todayEnergy = { val: null, unit: 'kWh', src: '645 00-01-00-00' }
  await Promise.allSettled([loadTrend(state), loadTodayEnergy(state)])
}

/** 从缓存设备重算 KPI/变压器/分路(纯同步) */
function computeMetrics(state: SpState): void {
  const devices = targetDevices(state)

  // 下拉选项(全部设备,含变压器标记;来自完整缓存不受选中影响)
  state.deviceOptions = cachedDevices.map(d => ({
    id: d.device_id,
    name: d.device_name,
    isTf: isTransformer(d.device_name),
    online: d.is_online === 1
  }))

  // 重置 KPI
  state.realPower = { val: null, unit: 'kW', src: '' }
  state.powerFactor = { val: null, unit: '', src: '' }
  state.demandNow = { val: null, unit: 'kW', src: '' }

  // --- 实时功率 / 功率因数 / 当前需量:范围内第一个有该遥测的设备 ---
  for (const d of devices) {
    const items = d.telemetry_data || []
    if (state.realPower.val === null) {
      const p = pickMetric(items, RE_REAL_POWER)
      if (p.val !== null) {
        const k = toKilo(p.val, p.unit)
        state.realPower = { val: k.val, unit: k.unit, src: d.device_name }
      }
    }
    if (state.powerFactor.val === null) {
      const pf = pickMetric(items, RE_POWER_FACTOR)
      if (pf.val !== null) state.powerFactor = { val: pf.val, unit: '', src: d.device_name }
    }
    if (state.demandNow.val === null) {
      const dm = pickMetric(items, RE_DEMAND)
      if (dm.val !== null) state.demandNow = { val: dm.val, unit: dm.unit || 'kW', src: 'max_demand_total' }
    }
  }

  // --- 变压器(范围内油浸装置;选中计量表时无 → 空列表) ---
  state.transformers = devices
    .filter(d => isTransformer(d.device_name))
    .slice(0, 4)
    .map(d => {
      const items = d.telemetry_data || []
      return {
        name: d.device_name,
        online: d.is_online === 1,
        oilTemp: pickMetric(items, RE_OIL_TEMP).val,
        oilPressure: pickMetric(items, RE_OIL_PRESSURE).val,
        loadRate: null // 需变压器额定容量(Sᴺ)平台参数,无数据源 → NA
      }
    })

  // --- 分路(范围内有电流遥测的非变压器设备) ---
  state.feeders = devices
    .filter(d => !isTransformer(d.device_name))
    .map(d => ({
      name: d.device_name,
      current: pickMetric(d.telemetry_data || [], RE_CURRENT).val,
      online: d.is_online === 1
    }))
    .filter(f => f.current !== null)
    .sort((a, b) => (b.current ?? 0) - (a.current ?? 0))
    .slice(0, 8)
}

/** 设备最新遥测 → 缓存 + 重算全部实时指标 */
async function loadTelemetry(state: SpState): Promise<void> {
  try {
    const resp: any = await getLatestTelemetryData()
    const raw = resp?.data ?? resp
    cachedDevices = Array.isArray(raw) ? raw : []
  } catch {
    cachedDevices = []
  }
  computeMetrics(state)
}

/** 告警计数 + 告警列表 */
async function loadAlarms(state: SpState): Promise<void> {
  try {
    const ac: any = await getAlarmCount()
    const count = Number(ac?.data?.alarm_device_total) || 0
    state.events = { val: count, unit: '起', src: '/alarm/device/counts' }
  } catch {
    /* 保持 NA */
  }

  try {
    const resp: any = await infoList({ page: 1, page_size: 6 })
    const list: any[] = resp?.data?.list || resp?.data || []
    state.alarms = (Array.isArray(list) ? list : []).slice(0, 6).map(a => {
      const level = String(a.alarm_status || a.alarm_level || '').toUpperCase()
      const sev: AlarmEvent['level'] = level === 'H' ? 'high' : level === 'M' ? 'mid' : level === 'L' ? 'low' : 'unknown'
      let time = ''
      const raw = a.create_at || a.created_at
      if (raw) {
        const dt = new Date(raw)
        if (!isNaN(dt.getTime())) {
          const p = (n: number) => String(n).padStart(2, '0')
          time = `${p(dt.getHours())}:${p(dt.getMinutes())}:${p(dt.getSeconds())}`
        }
      }
      return {
        time,
        source: a.name || a.alarm_config_name || '',
        content: a.content || a.description || a.name || '',
        level: sev
      }
    })
  } catch {
    state.alarms = []
  }
}

/**
 * 调 statistic 聚合接口。
 * 后端约定(telemetry_data.go processTimeRange):
 *  - time_range 取枚举:last_24h / last_15d 等;或 'custom' + 毫秒时间戳 start/end
 *  - 响应为 {x,x2,y} 数组(x=桶起始ms, x2=桶结束ms, y=聚合值)
 * 返回 null 表示无数据/失败。
 */
async function fetchAgg(devId: string, key: string, fn: 'max' | 'min' | 'avg', range: string): Promise<{ x: number; y: number }[]> {
  try {
    const resp: any = await telemetryDataHistoryList({
      device_id: devId,
      key,
      aggregate_window: '1h',
      aggregate_function: fn,
      time_range: range
    })
    const data = resp?.data
    const list: any[] = Array.isArray(data) ? data : (data?.list || [])
    const pts: { x: number; y: number }[] = []
    for (const row of list) {
      const x = Number(row.x)
      const y = Number(row.y)
      if (!Number.isNaN(x) && !Number.isNaN(y)) pts.push({ x, y })
    }
    return pts.sort((a, b) => a.x - b.x)
  } catch {
    return []
  }
}

/** 在生效设备范围内找第一个命中匹配规则的遥测项(用缓存,不发请求) */
function findDeviceMetric(state: SpState, patterns: RegExp[]): { devId: string; key: string; val: number; unit: string } | null {
  for (const d of targetDevices(state)) {
    const hit = (d.telemetry_data || []).find(it => patterns.some(p => p.test(`${it.label || ''}|${it.key}`)))
    if (hit) {
      const v = Number(hit.value)
      if (!Number.isNaN(v)) {
        return { devId: d.device_id, key: hit.key, val: v, unit: hit.unit || '' }
      }
    }
  }
  return null
}

/**
 * 功率趋势:优先今日(last_24h);数据停更时降级 last_15d(演示态)。
 * 副标题随窗口变化由组件层展示。
 */
async function loadTrend(state: SpState): Promise<void> {
  const power = findDeviceMetric(state, RE_REAL_POWER)
  if (!power) return

  // y 聚合的是原始单位(W),统一换算 kW
  const isWatt = (power.unit || '').toLowerCase() === 'w'
  const cv = (y: number) => (isWatt ? y / 1000 : y)

  for (const range of ['last_24h', 'last_15d']) {
    const pts = await fetchAgg(power.devId, power.key, 'max', range)
    if (pts.length === 0) continue
    const hours = pts.map(p => {
      const d = new Date(p.x)
      return (range === 'last_24h'
        ? String(d.getHours()).padStart(2, '0')
        : `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    })
    const values = pts.map(p => Math.round(cv(p.y) * 1000) / 1000)
    state.trend = { hours, values }
    // 高峰需量 = 窗口内小时 max(15min 滑差的近似)
    const maxV = Math.max(...values)
    state.peakDemand = {
      val: maxV,
      unit: 'kW',
      src: range === 'last_24h' ? 'statistic 1h max(今日)' : 'statistic 1h max(近15d,数据停更降级)'
    }
    return
  }
}

/**
 * 今日总用电量:正向有功电能(累积值)窗口差值。
 * E窗口 = E最新 − E窗口最早桶基线(桶内 min);今日无数据时降级近 15d。
 */
async function loadTodayEnergy(state: SpState): Promise<void> {
  const energy = findDeviceMetric(state, RE_ENERGY)
  if (!energy) return

  for (const range of ['last_24h', 'last_15d']) {
    const pts = await fetchAgg(energy.devId, energy.key, 'min', range)
    if (pts.length === 0) continue
    const base = pts[0].y // 窗口最早桶的桶内最小值(累积值基线)
    if (energy.val >= base) {
      state.todayEnergy = {
        val: Math.round((energy.val - base) * 100) / 100,
        unit: 'kWh',
        src: range === 'last_24h' ? '正向有功电能差值(今日)' : '正向有功电能差值(近15d,数据停更降级)'
      }
    }
    return
  }
}
