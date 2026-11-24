<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { useEcharts } from '@/hooks/chart/use-echarts'
import { SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpTrend' })

const sp = inject<SpState>(SP_STATE_KEY)!

// 24h 功率趋势:telemetry/datas/statistic 聚合;无数据 → NA
const hasData = computed(() => sp.trend !== null && sp.trend.values.length > 0)

const { domRef } = useEcharts(() => ({
  grid: { left: 52, right: 20, top: 26, bottom: 26 },
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: hasData.value ? sp.trend!.hours : [],
    axisLine: { lineStyle: { color: '#1c4a9e' } },
    axisLabel: { color: '#9fc3f0', fontSize: 11 }
  },
  yAxis: {
    type: 'value',
    name: 'kW',
    nameTextStyle: { color: '#9fc3f0' },
    axisLabel: { color: '#9fc3f0', fontSize: 11 },
    splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
  },
  series: [{
    type: 'line',
    smooth: true,
    symbol: 'none',
    data: hasData.value ? sp.trend!.values : [],
    lineStyle: { color: '#00d4ff', width: 2 },
    areaStyle: {
      color: {
        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(0,212,255,.35)' },
          { offset: 1, color: 'rgba(0,212,255,0)' }
        ]
      }
    }
  }]
}))
</script>

<template>
  <div
    v-if="hasData"
    ref="domRef"
    class="sp-chart"
  />
  <div
    v-else
    class="sp-na"
  >NA · {{ $t('smartPark.trend24h.title') }}</div>
</template>

<style lang="scss" scoped>
.sp-chart { width: 100%; height: 100%; min-height: 200px; }
</style>
