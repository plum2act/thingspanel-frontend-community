<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { useEcharts } from '@/hooks/chart/use-echarts'
import { fmtNum, SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpTfPie' })

const sp = inject<SpState>(SP_STATE_KEY)!

// 负载率需变压器额定容量(Sᴺ)平台参数,无数据源 → 本面板显示油温对比;
// 无油温遥测时整卡 NA
const hasData = computed(() => sp.transformers.some(t => t.oilTemp !== null))

const { domRef } = useEcharts(() => ({
  tooltip: { trigger: 'item' },
  legend: {
    textStyle: { color: '#9fc3f0', fontSize: 11 },
    top: 4,
    right: 8,
    itemWidth: 10,
    itemHeight: 10
  },
  series: [{
    type: 'pie',
    radius: ['38%', '62%'],
    center: ['50%', '54%'],
    label: { color: '#9fc3f0', fontSize: 11, formatter: '{b}\n{c}℃' },
    data: sp.transformers
      .filter(t => t.oilTemp !== null)
      .map((t, i) => ({
        name: t.name,
        value: t.oilTemp as number,
        itemStyle: {
          color: (t.oilTemp as number) >= 85 ? '#ff4d5e' : (i === 0 ? '#2a8af0' : '#00d4ff')
        }
      }))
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
  >NA · {{ $t('smartPark.transformer.loadRate') }}</div>
</template>

<style lang="scss" scoped>
.sp-chart { width: 100%; height: 100%; min-height: 260px; }
</style>
