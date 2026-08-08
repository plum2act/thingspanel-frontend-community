<script setup lang="ts">
import { ref } from 'vue'
import { $t } from '@/locales'
import { getOnlineDeviceTrend } from '@/service/api/system-data'
import { useEcharts } from '@/hooks/chart/use-echarts'

defineOptions({ name: 'HomeTrend' })

type Range = '1h' | '6h' | '24h' | '7d'
const range = ref<Range>('24h')

const rangeLabelKey: Record<Range, string> = {
  '1h': 'home.trend.range1h',
  '6h': 'home.trend.range6h',
  '24h': 'home.trend.range24h',
  '7d': 'home.trend.range7d'
}

// 客户端时间窗(API 不接 range 参数,本地按窗口切片)
const RANGE_MS: Record<Range, number> = {
  '1h': 3_600_000,
  '6h': 21_600_000,
  '24h': 86_400_000,
  '7d': 604_800_000
}

interface TrendPoint { ts: number; on: number; off: number }

const onlineRate = ref(0)
const avgRate = ref(0)
const updatedAt = ref('')
const allPoints = ref<TrendPoint[]>([])

const { domRef, updateOptions } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { show: false },
  grid: { left: 8, right: 16, top: 8, bottom: 8, containLabel: true },
  xAxis: { type: 'category', boundaryGap: false, data: [] as string[] },
  yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: '#f1f5f9' } } },
  series: [
    {
      name: 'online',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 2.5, color: '#646cff' },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0, color: 'rgba(100,108,255,0.25)' },
          { offset: 1, color: 'rgba(100,108,255,0)' }
        ] }
      },
      data: [] as [number, number][]
    },
    {
      name: 'offline',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 2, color: '#f97316', type: 'dashed' },
      data: [] as [number, number][]
    }
  ]
}))

// 跨天窗口(24h/7d)显示 MM-DD HH:MM,短窗口只显示 HH:MM
function fmtTime(ms: number, withDate: boolean) {
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  if (!withDate) return `${hh}:${mm}`
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mo}-${dd} ${hh}:${mm}`
}

// 按当前 range 过滤全量点并重渲染(不重新请求)
function render() {
  const withDate = range.value === '24h' || range.value === '7d'
  const parsed = allPoints.value
    .slice()
    .sort((a, b) => a.ts - b.ts)

  if (parsed.length === 0) {
    onlineRate.value = 0
    avgRate.value = 0
    return
  }

  // 相对最新点的时间窗;窗口内无点则回退全量
  const latestTs = parsed[parsed.length - 1].ts
  const cutoff = latestTs - RANGE_MS[range.value]
  const windowed = parsed.filter(p => p.ts >= cutoff)
  const usePoints = windowed.length > 0 ? windowed : parsed

  const online: [number, number][] = []
  const offline: [number, number][] = []
  const xLabels: string[] = []
  let rateSum = 0
  let rateCount = 0

  for (const p of usePoints) {
    online.push([p.ts, p.on])
    offline.push([p.ts, p.off])
    xLabels.push(fmtTime(p.ts, withDate))
    const total = p.on + p.off
    if (total > 0) {
      rateSum += p.on / total
      rateCount++
    }
  }

  const last = usePoints[usePoints.length - 1]
  const lastTotal = last.on + last.off
  onlineRate.value = lastTotal > 0 ? Math.round((last.on / lastTotal) * 100) : 0
  avgRate.value = rateCount > 0 ? Math.round((rateSum / rateCount) * 100) : 0

  updateOptions(opts => {
    opts.xAxis.data = xLabels
    opts.series[0].data = online
    opts.series[1].data = offline
    return opts
  })
}

async function refresh() {
  try {
    const resp: any = await getOnlineDeviceTrend()
    const raw = resp?.data?.points
    if (Array.isArray(raw)) {
      allPoints.value = raw
        .map((p: any) => ({
          ts: new Date(p.timestamp).getTime(),
          on: Number(p.device_online) || 0,
          off: Number(p.device_offline) || 0
        }))
        .filter((p: TrendPoint) => !isNaN(p.ts))
      updatedAt.value = new Date().toLocaleTimeString()
    }
    render()
  } catch (e) {
    // 静默
  }
}

function changeRange(r: Range) {
  range.value = r
  render()
}

refresh()
defineExpose({ refresh })
</script>

<template>
  <div class="home-card trend-card">
    <div class="card-head">
      <h3><span class="bar"></span>{{ $t('home.trend.title') }}</h3>
      <div class="win-toggle">
        <button
          v-for="r in (['1h','6h','24h','7d'] as Range[])"
          :key="r"
          :class="['win-btn', { on: range === r }]"
          @click="changeRange(r)"
        >{{ $t(rangeLabelKey[r]) }}</button>
      </div>
    </div>
    <div class="rate-line">
      <span class="rate">{{ onlineRate }}%</span>
      <span class="rate-sub">{{ $t('home.trend.currentRate') }} · {{ $t('home.trend.avgRate', { range: $t(rangeLabelKey[range]), avg: avgRate }) }}</span>
    </div>
    <div ref="domRef" class="trend-chart"></div>
    <div class="trend-legend">
      <span><i class="lg online"></i>{{ $t('home.trend.online') }}</span>
      <span><i class="lg offline"></i>{{ $t('home.trend.offline') }}</span>
      <span class="updated">{{ $t('home.trend.updatedAt', { time: updatedAt }) }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.trend-card { padding: 18px; }
.card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.card-head h3 { margin: 0; font-size: 14px; font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; }
.bar { width: 3px; height: 14px; background: #646cff; border-radius: 2px; display: inline-block; }

.win-toggle { display: flex; gap: 4px; background: #f1f5f9; border-radius: 7px; padding: 3px; }
.win-btn { font-size: 11px; color: #64748b; padding: 4px 10px; border-radius: 5px; border: none; background: transparent; cursor: pointer; }
.win-btn.on { background: #fff; color: #646cff; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }

.rate-line { display: flex; align-items: baseline; gap: 12px; }
.rate { font-size: 26px; font-weight: 800; color: #646cff; }
.rate-sub { font-size: 12px; color: #94a3b8; }

.trend-chart { height: 160px; margin-top: 8px; }

.trend-legend { display: flex; gap: 16px; font-size: 11px; color: #64748b; margin-top: 8px; }
.trend-legend i { display: inline-block; width: 12px; height: 3px; border-radius: 2px; margin-right: 5px; vertical-align: middle; }
.lg.online { background: #646cff; }
.lg.offline { background: #f97316; }
.updated { margin-left: auto; color: #94a3b8; }
</style>
