/* ============================================================
   sp-design-data — 设计稿示范数据(静态)
   来源:《智慧园区电力设备运行数据分析管理平台-界面设计.html》各屏示例值。
   用途:02~10 屏视觉完整实现;真实数据接入后逐步替换为 API 结果。
   ============================================================ */

/* ---------- S2 0.4kV 配电系统图:选中设备参数 ---------- */
export const S2_SELECTED_DEVICE = {
  lineVoltage: { label: 'Uab / Ubc / Uca', values: '398.2 / 399.1 / 397.8', unit: 'V' },
  phaseCurrent: { label: '三相电流 Ia / Ib / Ic', values: '178.2 / 181.6 / 176.4', unit: 'A' },
  power: { label: '总有功 / 功率因数', values: '412.7', pf: '0.94', unit: 'kW' },
  alarmWord: { value: '0x0202', desc: 'BIT9=三相不平衡；BIT1=过载长延时告警' },
}

/* ---------- S2 单线图:变压器进线 + 出线回路 ---------- */
export interface SlgTf {
  name: string
  oilTemp: string
  oilLevel: string
  loadRate: string
  qf: string
}
export const S2_TRANSFORMERS: SlgTf[] = [
  { name: '1# 变压器', oilTemp: '油温 62.4℃', oilLevel: '油位 正常', loadRate: '负载率 28.2%', qf: 'QF1' },
  { name: '2# 变压器', oilTemp: '油温 71.8℃', oilLevel: '油位 正常', loadRate: '负载率 29.3%', qf: 'QF2' },
]

export interface SlgFeeder {
  id: string
  name: string
  /** normal=绿(合闸运行) blue=蓝(运行) yellow=黄(过载) red=红(故障/停电) gray=灰(分闸/停电) */
  color: 'g' | 'b' | 'y' | 'r' | 'gy'
  current: string
  status: string
}
export const S2_FEEDERS: SlgFeeder[] = [
  { id: 'F1', name: 'F1 综合楼', color: 'g', current: '82.4A', status: '正常' },
  { id: 'F2', name: 'F2 车间', color: 'b', current: '121.6A', status: '正常' },
  { id: 'F3', name: 'F3 充电桩', color: 'r', current: '0A', status: '停电' },
  { id: 'F4', name: 'F4 空调', color: 'b', current: '96.3A', status: '正常' },
  { id: 'F5', name: 'F5 照明', color: 'y', current: '110.5A', status: '过载' },
  { id: 'F6', name: 'F6 备用', color: 'g', current: '12.1A', status: '正常' },
]

/* ---------- S3 分路电能明细表 ---------- */
export interface FeederEnergyRow {
  name: string
  combined: number
  forward: number
  reverse: number
  reactive: number
  sharp: number
  peak: number
  flat: number
  valley: number
  source: string
}
export const S3_ENERGY_ROWS: FeederEnergyRow[] = [
  { name: 'F1 综合楼', combined: 12860.4, forward: 12842.0, reverse: 18.4, reactive: 2146.2, sharp: 1284.2, peak: 4612.5, flat: 5120.8, valley: 1824.5, source: '645 00-01-00-00 × CT变比' },
  { name: 'F2 车间', combined: 21456.8, forward: 21456.8, reverse: 0.0, reactive: 5364.2, sharp: 2574.8, peak: 8582.7, flat: 7516.4, valley: 2782.9, source: '645 00-15-00-00~00-3D-44-00' },
  { name: 'F3 充电桩', combined: 5824.0, forward: 4216.0, reverse: 1608.0, reactive: 116.8, sharp: 0.0, peak: 1456.0, flat: 1747.2, valley: 2620.8, source: '645 正向/反向 + 费率数据块' },
  { name: 'F4 空调', combined: 16104.2, forward: 16104.2, reverse: 0.0, reactive: 4826.4, sharp: 0.0, peak: 6441.7, flat: 7247.4, valley: 2415.6, source: 'Modbus 电能寄存器 + 645' },
  { name: 'F5 照明', combined: 3428.6, forward: 3428.6, reverse: 0.0, reactive: 342.9, sharp: 0.0, peak: 685.7, flat: 1714.3, valley: 1028.6, source: '645 冻结数据' },
  { name: 'F6 备用', combined: 426.2, forward: 426.2, reverse: 0.0, reactive: 21.3, sharp: 0.0, peak: 85.2, flat: 213.1, valley: 127.9, source: '645 当前总电能' },
]
export const S3_CHART = {
  feeders: ['F1综合楼', 'F2车间', 'F3充电桩', 'F4空调', 'F5照明', 'F6备用'],
  forward: [12842, 21456, 4216, 16104, 3428, 426],
  reverse: [18, 0, 1608, 0, 0, 0],
  compose: [
    { name: 'F2车间', value: 36, color: '#2a8af0' },
    { name: 'F4空调', value: 22, color: '#00d4ff' },
    { name: 'F1综合楼', value: 18, color: '#a97fff' },
    { name: 'F5照明', value: 13, color: '#ffc53d' },
    { name: 'F3充电桩', value: 8, color: '#2ee6a6' },
    { name: 'F6备用', value: 3, color: '#6f93c6' },
  ],
}

/* ---------- S4 变压器需量 ---------- */
export const S4_KPIS = [
  { name: '本月最大有功需量', value: '486.2', unit: 'kW', sub: '发生 2026-08-28 14:15', warn: false },
  { name: '当前有功需量', value: '412.7', unit: 'kW', sub: '窗口 14:00~14:15', warn: false },
  { name: '当前无功需量', value: '148.6', unit: 'kvar', sub: '', warn: false },
  { name: '当前视在需量', value: '438.9', unit: 'kVA', sub: '', warn: false },
  { name: '需量利用率', value: '69.6', unit: '%', sub: '1#T 额定容量 630kVA；黄色预警阈值 70%', warn: true },
]
export const S4_DETAIL_ROWS = [
  { window: '14:00~14:15', p: 412.7, q: 148.6, s: 438.9 },
  { window: '13:45~14:00', p: 408.2, q: 146.2, s: 433.6 },
  { window: '13:30~13:45', p: 395.6, q: 141.8, s: 420.3 },
  { window: '13:15~13:30', p: 386.4, q: 138.5, s: 410.5 },
  { window: '13:00~13:15', p: 372.1, q: 132.4, s: 394.8 },
  { window: '12:45~13:00', p: 368.9, q: 130.6, s: 391.2 },
]
export const S4_CURVE = {
  hours: ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'],
  pDemand: [180, 165, 150, 145, 160, 210, 290, 380, 420, 438, 460, 470, 455, 440, 486, 468, 450, 420, 380, 320, 260, 220, 195, 170],
  qDemand: [65, 58, 52, 50, 55, 72, 102, 136, 152, 158, 168, 172, 164, 158, 176, 170, 164, 152, 138, 116, 94, 80, 71, 62],
  sDemand: [192, 176, 160, 154, 170, 225, 310, 406, 446, 464, 488, 500, 482, 466, 520, 502, 484, 452, 404, 340, 276, 234, 206, 180],
}

/* ---------- S5 能耗管理 ---------- */
export const S5_KPIS = [
  { name: '统计区间总用电量', value: '59,288.2', unit: 'kWh', trend: '环比 -3.2%  同比 +5.8%', warn: false },
  { name: '平均日电用电量', value: '1,976.3', unit: 'kWh/d', trend: '', warn: false },
  { name: '电费估算', value: '7,236.5', unit: '元', trend: '', warn: false },
  { name: '等效碳排放', value: '34.2', unit: 'tCO₂', trend: '', warn: false },
]
export const S5_PIE = {
  feeder: [
    { name: 'F1 综合楼', value: 8260, color: '#2a8af0' },
    { name: 'F2 车间', value: 7480, color: '#00d4ff' },
    { name: 'F3 充电桩', value: 5920, color: '#7a5cff' },
    { name: 'F4 空调', value: 4310, color: '#ffc53d' },
    { name: 'F5 照明', value: 2160, color: '#2ee6a6' },
  ],
  usage: [
    { name: '动力', value: 13400, color: 'rgba(0,212,255,.75)' },
    { name: '照明/插座', value: 5160, color: 'rgba(255,197,61,.75)' },
    { name: '空调', value: 6240, color: 'rgba(122,92,255,.75)' },
    { name: '特殊（充电桩）', value: 5920, color: 'rgba(46,230,166,.75)' },
    { name: '公杂', value: 2310, color: 'rgba(160,190,220,.6)' },
  ],
}
export const S5_TREND = {
  days: ['08-24', '08-25', '08-26', '08-27', '08-28', '08-29', '08-30'],
  current: [4160, 4280, 4390, 4520, 4470, 4610, 4430],
  lastYear: [4380, 4420, 4510, 4460, 4580, 4650, 4620],
  yoy: [-5.0, -3.2, -2.7, 1.3, -2.4, -0.9, -4.1],
}
export const S5_STACK = {
  days: ['08-24', '08-25', '08-26', '08-27', '08-28', '08-29', '08-30'],
  sharp: [640, 660, 680, 700, 690, 710, 690],
  peak: [1280, 1320, 1350, 1390, 1380, 1410, 1360],
  flat: [1120, 1160, 1190, 1230, 1210, 1250, 1210],
  valley: [1120, 1140, 1170, 1200, 1190, 1240, 1170],
}
export const S5_RANK = {
  feeders: ['F1 综合楼', 'F2 车间', 'F3 充电桩', 'F4 空调', 'F5 照明', 'F6 数据机房', 'F7 水泵房', 'F8 电梯', 'F9 公区', 'F10 备用'],
  values: [8260, 7480, 5920, 4310, 2160, 1890, 1420, 980, 640, 0],
}

/* ---------- S6 故障告警 ---------- */
export const S6_PROTECTION_ROWS = [
  { type: '短路瞬时', mode: 'g', modeText: '告警+出口', action: '出口', setting: '400%In' },
  { type: '短路短延时', mode: 'g', modeText: '告警+出口', action: '出口', setting: '200%In / 0.2s' },
  { type: '过载长延时', mode: 'g', modeText: '告警+出口', action: '告警', setting: '110%In / 12s' },
  { type: '重载', mode: 'y', modeText: '仅告警', action: '告警', setting: '80%In / 12s' },
  { type: '过压', mode: 'g', modeText: '告警+出口', action: '出口', setting: '125%Un / 2s' },
  { type: '低压', mode: 'g', modeText: '告警', action: '告警', setting: '75%Un / 2s' },
  { type: '三相不平衡', mode: 'g', modeText: '告警', action: '告警', setting: '30% / 60s' },
  { type: '断零', mode: 'g', modeText: '告警+出口', action: '出口', setting: '10%Un / 2s' },
]
export interface AlarmRow {
  time: string
  feeder: string
  type: string
  actionValue: string
  setting: string
  action: string
  level: '紧急' | '停电' | '故障' | '异常' | '预警'
  levelTag: 'r' | 'o' | 'y'
  confirmed: boolean
  wave: boolean
  canConfirm: boolean
}
export const S6_ALARM_ROWS: AlarmRow[] = [
  { time: '15:02:31', feeder: 'F5 照明', type: '过载长延时告警', actionValue: '105.2%In', setting: '100%In', action: '告警', level: '异常', levelTag: 'o', confirmed: false, wave: true, canConfirm: true },
  { time: '14:47:05', feeder: 'F3 充电桩', type: '停电/失电事件', actionValue: '—', setting: '—', action: '事件', level: '停电', levelTag: 'r', confirmed: false, wave: false, canConfirm: true },
  { time: '13:58:12', feeder: '2#变压器总进线', type: '三相电流不平衡', actionValue: '32.1%', setting: '30%', action: '告警', level: '预警', levelTag: 'y', confirmed: true, wave: true, canConfirm: false },
  { time: '11:26:44', feeder: 'F3 充电桩', type: '接地保护（剩余电流）', actionValue: '216mA', setting: '100mA', action: '出口', level: '故障', levelTag: 'r', confirmed: true, wave: true, canConfirm: false },
  { time: '09:15:33', feeder: 'F1 综合楼', type: '相序错', actionValue: '负序', setting: '—', action: '告警', level: '异常', levelTag: 'o', confirmed: true, wave: false, canConfirm: false },
]
export const S6_STATUS_CHART = {
  feeders: ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', '2#总'],
  urgent: [0, 0, 2, 0, 0, 0, 0],
  important: [1, 0, 1, 0, 1, 0, 1],
  general: [0, 2, 0, 1, 1, 1, 0],
}
export const S6_TYPE_CHART = {
  types: ['过载长延时', '停电/失电', '三相不平衡', '接地(剩余电流)', '相序错', '过压', '低压', '断零'],
  counts: [3, 2, 2, 1, 1, 0, 0, 0],
}

/* ---------- S7 停电主动感知 ---------- */
export const S7_KPIS = [
  { name: '当前停电分路', value: '1', unit: '条', sub: 'F3 充电桩', warn: false },
  { name: '今日停电次数', value: '2', unit: '次', sub: '计划 0 · 故障 1 · 闪断 1', warn: false },
  { name: '最近一次停电', value: '14:47', unit: '', sub: '持续 15 分钟', warn: false },
  { name: '停电损失电量', value: '86.4', unit: 'kWh', sub: '', warn: true },
]
export const S7_OUTAGE_ROWS = [
  { start: '2026-08-30 14:47:05', end: '—', feeder: 'F3 充电桩', type: '故障停电', duration: '15 min', loss: 86.4, affected: '充电桩 #1~#4', status: 'r', statusText: '未恢复', source: '失电事件上送 + 电压归零' },
  { start: '2026-08-30 08:12:18', end: '2026-08-30 08:12:22', feeder: 'F2 车间', type: '瞬间闪断', duration: '4 s', loss: 0.12, affected: '—', status: 'g', statusText: '已恢复', source: '停复电事件 + SOE' },
]
export const S7_CURVE = {
  days: ['08-24', '08-25', '08-26', '08-27', '08-28', '08-29', '08-30'],
  loss: [0, 0, 0.4, 0, 0, 4.8, 86.5],
  counts: [0, 0, 1, 0, 0, 1, 2],
}

/* ---------- S8 变压器运行状态监测 ---------- */
export const S8_KPIS = [
  { name: '油顶温度', value: '62.4', unit: '℃', sub: '报警阈值 85℃ · 保护阈值 95℃' },
  { name: '油箱压力', value: '98.2', unit: 'kPa', sub: '正常范围 71~181kPa · 报警阈值 150kPa' },
  { name: '油位状态', text: '正常', sub: '浮子深入油箱 120mm ±10mm；低油位阈值可配置' },
  { name: '告警状态字', text: '0x0000', sub: 'BIT0油位低；BIT1油温保护；BIT2压力保护' },
]
export const S8_PARAM_ROWS = [
  { name: '油顶温度', value: '62.4℃', source: '645 B0-8B-02' },
  { name: '油箱压力', value: '98.2kPa', source: '645 B0-8B-01' },
  { name: '油位状态', tag: 'g', tagText: '正常', source: '645 B0-8B-03' },
  { name: '油温保护值', value: '95℃', source: 'Modbus 100' },
  { name: '油温报警值', value: '85℃', source: 'Modbus 106' },
  { name: '压力保护值', value: '150kPa', source: 'Modbus 102' },
  { name: '压力报警值', value: '130kPa', source: 'Modbus 108' },
  { name: 'DI1', tag: 'g', tagText: '断开', source: 'Modbus 203' },
  { name: 'DI2', tag: 'g', tagText: '断开', source: 'Modbus 204' },
  { name: 'DI3', tag: 'g', tagText: '断开', source: 'Modbus 205' },
  { name: 'DI4', tag: 'g', tagText: '断开', source: 'Modbus 206' },
]
export const S8_TREND = {
  times: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00'],
  oilTemp: [41, 45, 49, 54, 58, 62, 66, 70, 73, 71, 67, 64, 62],
  pressure: [95.1, 95.8, 96.6, 97.2, 97.9, 98.4, 99.0, 99.4, 99.1, 98.6, 98.2, 98.0, 98.2],
  loadRate: [24, 30, 36, 44, 52, 58, 61, 63, 66, 64, 59, 55, 52],
}

/* ---------- S9 变压器历史查询 ---------- */
export const S9_EVENT_ROWS = [
  { time: '08-28 16:42', event: '油温高预警', tag: 'y', value: '85.2℃' },
  { time: '08-27 09:12', event: '压力保护动作', tag: 'r', value: '152.0kPa' },
  { time: '08-24 11:05', event: '油位低', tag: 'o', value: '低' },
  { time: '08-22 14:33', event: '油温高预警', tag: 'y', value: '84.8℃' },
  { time: '08-20 08:22', event: '压力恢复正常', tag: 'g', value: '99.2kPa' },
]
export const S9_DETAIL_ROWS = [
  { time: '2026-08-30 15:00', oilT: 62.4, oilP: 98.2, oilLevel: 'g', oilLevelText: '正常', tAlarm: 'g', tAlarmText: '未越限', pAlarm: 'g', pAlarmText: '未越限', word: '0x0000', remark: '—' },
  { time: '2026-08-30 14:00', oilT: 63.1, oilP: 98.5, oilLevel: 'g', oilLevelText: '正常', tAlarm: 'g', tAlarmText: '未越限', pAlarm: 'g', pAlarmText: '未越限', word: '0x0000', remark: '—' },
  { time: '2026-08-28 16:42', oilT: 85.2, oilP: 101.1, oilLevel: 'g', oilLevelText: '正常', tAlarm: 'y', tAlarmText: '越限', pAlarm: 'g', pAlarmText: '未越限', word: '0x0002', remark: '油温高预警' },
  { time: '2026-08-27 09:12', oilT: 74.6, oilP: 152.0, oilLevel: 'g', oilLevelText: '正常', tAlarm: 'g', tAlarmText: '未越限', pAlarm: 'r', pAlarmText: '越限', word: '0x0004', remark: '压力保护动作' },
  { time: '2026-08-24 11:05', oilT: 58.3, oilP: 97.8, oilLevel: 'r', oilLevelText: '低', tAlarm: 'g', tAlarmText: '未越限', pAlarm: 'g', pAlarmText: '未越限', word: '0x0001', remark: '油位低告警' },
]
export const S9_HIST = {
  days: ['08-24', '08-25', '08-26', '08-27', '08-28', '08-29', '08-30'],
  oilTMax: [71, 74, 78, 85, 85.2, 76, 68],
  oilTAvg: [52, 55, 58, 61, 63, 57, 53],
  oilTMin: [38, 40, 41, 43, 44, 42, 39],
  pMax: [99, 101, 99, 152, 105, 100, 99],
  pMin: [92, 93, 92, 95, 93, 92, 91],
}

/* ---------- S10 数据架构与公式总表 ---------- */
export interface S10DataRow {
  module: string
  item: string
  source: string
  formula: string
  period: string
}
export const S10_DATA_ROWS: S10DataRow[] = [
  { module: '总览大屏', item: '今日总用电量', source: '各分路 DL/T645 正向有功总电能 00-01-00-00', formula: 'E总 = Σ(E当前 − E昨日24:00) × CT变比', period: '5min' },
  { module: '总览大屏', item: '总有功功率', source: 'Modbus 1030 总有功功率（float）', formula: 'P总 = raw × CT变比（kW）', period: '15s' },
  { module: '总览大屏', item: '综合功率因数', source: 'Modbus 1054', formula: 'cosφ = P / S（装置已计算）', period: '15s' },
  { module: '总览大屏', item: '变压器负载率', source: 'Modbus 1046 总视在功率；变压器额定容量', formula: 'β = S / Sᴺ × 100%', period: '15s' },
  { module: '0.4kV 系统图', item: '三相电压/电流/功率', source: 'Modbus 1000~1056', formula: 'U/I 低压侧直接显示；I一次 = I二次 × CT变比', period: '15s' },
  { module: '0.4kV 系统图', item: '开关位置', source: 'DI1/DI2 + 645 04-CC-30-01', formula: 'BIT=1 合闸/闭合；BIT=0 分闸/断开', period: '变位即时' },
  { module: '分路电能量', item: '各费率/分相电能', source: 'DL/T645 00-xx-xx-xx 系列', formula: '一次值 = 二次值 × CT变比；电费 = Σ(E费率 × P电价)', period: '5min/冻结' },
  { module: '变压器需量', item: '15min 滑差需量', source: 'Modbus 1024~1028 相有功功率', formula: 'P_d = max(窗口平均 P)×CT变比', period: '15min' },
  { module: '变压器需量', item: '当前有功/无功/视在需量', source: '645 02-80-00-04~06', formula: '乘以 CT变比', period: '15s' },
  { module: '能耗分析', item: '峰谷平电量', source: '费率电能或分钟功率积分', formula: '按当地尖/峰/平/谷时段累计', period: '5min' },
  { module: '能耗分析', item: '碳排放', source: '用电量', formula: 'CE = E(kWh) × EF / 1000', period: '日/月' },
  { module: '故障告警', item: '短路/过载/过压/缺相/断零/不平衡/接地', source: '645 04-CC-30-02 保护运行状态字；Modbus 事件记录', formula: '按定值与延时判断；β不平衡=(Imax−Imin)/Imax×100%', period: '事件即时' },
  { module: '停电感知', item: '停电/复电事件', source: '装置失电检测 + 超级电容上送', formula: 'U < 20%Un 持续 2s → 停电；恢复持续 2s → 复电', period: '事件即时' },
  { module: '停电感知', item: '损失电量', source: '停复电时刻电能 + 平均功率外推', formula: 'ΔE = P_avg × T停电 或 E复电 − E停电', period: '事件即时' },
  { module: '变压器监测', item: '油温', source: 'Modbus 2~3 或 645 B0-8B-02', formula: 'T = raw / 10（℃）', period: '60s' },
  { module: '变压器监测', item: '油箱压力', source: 'Modbus 0~1 或 645 B0-8B-01', formula: 'P = raw / 1000（kPa）', period: '60s' },
  { module: '变压器监测', item: '油位/告警/开关量', source: 'Modbus 200~206；645 B0-8B-03~05', formula: '0=正常/断开；1=低/闭合', period: '60s/变位' },
  { module: '变压器历史', item: '历史曲线/极值', source: '时序库聚合', formula: 'max/min/avg；越限时长统计', period: '—' },
]
