<script setup lang="ts">
import { inject } from 'vue'
import { $t } from '@/locales'
import { fmtNum, SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpDemand' })

const sp = inject<SpState>(SP_STATE_KEY)!

const NA = () => $t('smartPark.common.na')

// 需求 5 卡:
//  - 当前有功需量:装置召测值 max_demand_total(645 02-80-00-04) ✅ 有数据
//  - 无功/视在需量:遥测无对应项 → NA
//  - 月最大需量:无月度聚合接口 → NA
//  - 需量利用率:需变压器额定容量 Sᴺ 参数 → NA(永久,提需求)
const cards = [
  {
    key: 'monthMaxDemand',
    val: null as number | null,
    unit: 'kw',
    src: '—',
    reason: '无月度聚合接口'
  },
  {
    key: 'currentP',
    val: sp.demandNow.val,
    unit: 'kw',
    src: sp.demandNow.val !== null ? (sp.demandNow.src || '') : '—',
    reason: ''
  },
  { key: 'currentQ', val: null as number | null, unit: 'kvar', src: '—', reason: '遥测无无功需量项' },
  { key: 'currentS', val: null as number | null, unit: 'kva', src: '—', reason: '遥测无视在需量项' },
  {
    key: 'utilization',
    val: null as number | null,
    unit: '%',
    src: '—',
    reason: '缺变压器额定容量 Sᴺ'
  }
]
</script>

<template>
  <div class="sp-demand">
    <div
      v-for="d in cards"
      :key="d.key"
      class="sp-demand-tile"
    >
      <div class="sp-demand-lbl">{{ $t(`smartPark.demand.${d.key}`) }}</div>
      <div class="sp-demand-val">
        <span :class="['sp-demand-num', { 'is-na': d.val === null }]">
          {{ d.val !== null ? fmtNum(d.val, 2) : NA() }}
        </span>
        <span
          v-if="d.unit !== '%'"
          class="sp-demand-u"
        >{{ $t(`smartPark.demand.${d.unit}`) }}</span>
      </div>
      <div
        v-if="d.key === 'utilization'"
        class="sp-demand-sub"
      >{{ $t('smartPark.demand.threshold70') }}</div>
      <div
        v-else-if="d.reason"
        class="sp-demand-sub"
        :title="d.reason"
      >{{ d.reason }}</div>
      <div
        v-else
        class="sp-demand-sub"
      >&nbsp;</div>
      <div class="sp-demand-src">{{ $t('smartPark.kpi.dataSource') }} {{ d.src }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sp-demand {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  width: 100%;
  height: 100%;
}
.sp-demand-tile {
  position: relative;
  background: linear-gradient(145deg, rgba(14, 43, 92, 0.85), rgba(8, 24, 56, 0.85));
  border: 1px solid #123c74;
  border-radius: 8px;
  padding: 10px 12px;
  overflow: hidden;
}
.sp-demand-tile::before {
  content: '';
  position: absolute; top: 0; left: 12px; right: 12px; height: 1px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  opacity: 0.5;
}

.sp-demand-lbl { font-size: 11px; color: #9fc3f0; }
.sp-demand-val { font-family: 'Consolas', monospace; margin: 3px 0; }
.sp-demand-num { font-size: 20px; font-weight: 700; color: #fff; }
.sp-demand-num.is-na { font-size: 16px; color: #ff8b3d; }
.sp-demand-u { font-size: 11px; color: #9fc3f0; margin-left: 3px; }
.sp-demand-sub { font-size: 10px; color: #6f93c6; }
.sp-demand-src { font-size: 9.5px; color: #6f93c6; margin-top: 4px; }

@media (max-width: 1280px) {
  .sp-demand { grid-template-columns: repeat(3, 1fr); }
}
</style>
