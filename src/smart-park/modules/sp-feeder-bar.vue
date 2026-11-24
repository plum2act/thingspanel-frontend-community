<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { useEcharts } from '@/hooks/chart/use-echarts'
import { SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpFeederBar' })

const sp = inject<SpState>(SP_STATE_KEY)!

// 真实分路电流(数据层已按电流降序,取前 8)
const hasData = computed(() => sp.feeders.length > 0)

// 颜色按 80%/100% In 规则需额定电流参数,无数据源时统一蓝色渐变
const { domRef } = useEcharts(() => ({
  grid: { left: 90, right: 40, top: 8, bottom: 24 },
  tooltip: {},
  xAxis: {
    type: 'value',
    name: 'A',
    nameTextStyle: { color: '#9fc3f0' },
    splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } },
    axisLabel: { color: '#9fc3f0', fontSize: 11 }
  },
  yAxis: {
    type: 'category',
    data: sp.feeders.map(d => d.name.length > 8 ? `${d.name.slice(0, 8)}…` : d.name).reverse(),
    axisLine: { lineStyle: { color: '#1c4a9e' } },
    axisLabel: { color: '#bcd8ff', fontSize: 11 }
  },
  series: [{
    type: 'bar',
    barWidth: 12,
    data: sp.feeders.map(d => ({
      value: d.current ?? 0,
      itemStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: d.online ? '#2a8af0' : '#ff4d5e' },
            { offset: 1, color: d.online ? '#0a3b8f' : '#5a1a1a' }
          ]
        }
      }
    })).reverse(),
    label: {
      show: true, position: 'right',
      color: '#e8f4ff', fontSize: 11,
      formatter: (p: { value: number }) => (p.value > 0 ? `${p.value}A` : $t('smartPark.topology.powerOff'))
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
  >NA · {{ $t('smartPark.loadRank.title') }}</div>
</template>

<style lang="scss" scoped>
.sp-chart { width: 100%; height: 100%; min-height: 260px; }
</style>
