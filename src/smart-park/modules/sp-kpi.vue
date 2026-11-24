<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { fmtNum, SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpKpi' })

const sp = inject<SpState>(SP_STATE_KEY)!

const NA = () => $t('smartPark.common.na')

// 数值显示:有数据显示千分位+定小数,无数据 NA
function show(m: { val: number | string | null }, digits = 1): string {
  if (m.val === null || m.val === undefined || m.val === '') return NA()
  return typeof m.val === 'number' ? fmtNum(m.val, digits) : String(m.val)
}

interface KpiView {
  key: string
  text: string
  unit: string
  src: string
  formula: string
  status: 'normal' | 'warn' | 'up' | 'dn' | 'na'
  sub?: string
}

const kpis = computed<KpiView[]>(() => [
  {
    key: 'todayEnergy',
    text: show(sp.todayEnergy),
    unit: sp.todayEnergy.val !== null ? sp.todayEnergy.unit : '',
    src: sp.todayEnergy.src || '—',
    formula: 'Σ(E正向 × CT)',
    status: sp.todayEnergy.val !== null ? 'normal' : 'na'
  },
  {
    key: 'todayPeakDemand',
    text: show(sp.peakDemand),
    unit: sp.peakDemand.val !== null ? sp.peakDemand.unit : '',
    src: sp.peakDemand.val !== null ? (sp.peakDemand.src || '') : '—',
    formula: 'max(1/900·∫P dt)',
    status: sp.peakDemand.val !== null ? 'normal' : 'na'
  },
  {
    key: 'realPower',
    text: show(sp.realPower),
    unit: sp.realPower.val !== null ? sp.realPower.unit : '',
    src: sp.realPower.val !== null ? `/device/telemetry/latest (${sp.realPower.src || ''})` : '—',
    formula: '× CT 变比',
    status: sp.realPower.val !== null ? 'warn' : 'na'
  },
  {
    key: 'powerFactor',
    text: show(sp.powerFactor, 2),
    unit: '',
    src: sp.powerFactor.val !== null ? `/device/telemetry/latest (${sp.powerFactor.src || ''})` : '—',
    formula: 'cosφ = P/S',
    status: sp.powerFactor.val !== null ? 'up' : 'na'
  },
  {
    key: 'carbon',
    text: NA(),
    unit: 'tCO₂',
    src: '—',
    formula: 'CE = E×0.5771/1000',
    status: 'na'
  },
  {
    key: 'events',
    text: sp.events.val !== null ? String(sp.events.val) : NA(),
    unit: sp.events.val !== null ? sp.events.unit : '',
    src: sp.events.val !== null ? sp.events.src : '—',
    formula: '告警计数',
    status: sp.events.val !== null && Number(sp.events.val) > 0 ? 'dn' : (sp.events.val !== null ? 'normal' : 'na')
  }
])
</script>

<template>
  <div class="sp-kpi-row">
    <div
      v-for="k in kpis"
      :key="k.key"
      class="sp-kpi"
      :class="k.status"
    >
      <div class="sp-kpi-top">
        <span class="sp-kpi-lbl">{{ $t(`smartPark.kpi.${k.key}`) }}</span>
        <span
          v-if="k.status === 'na'"
          class="sp-kpi-na-tag"
        >NA</span>
      </div>
      <div class="sp-kpi-val">
        <span :class="['sp-kpi-num', { 'is-na': k.status === 'na' }]">{{ k.text }}</span>
        <span
          v-if="k.unit"
          class="sp-kpi-u"
        >{{ k.unit }}</span>
      </div>
      <div class="sp-kpi-sub">&nbsp;</div>

      <div class="sp-kpi-src">
        <b>{{ $t('smartPark.kpi.dataSource') }}</b> {{ k.src }}
        <span class="sp-kpi-fx">{{ k.formula }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sp-kpi-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}

.sp-kpi {
  position: relative;
  background: linear-gradient(145deg, rgba(14, 43, 92, 0.85), rgba(8, 24, 56, 0.85));
  border: 1px solid #123c74;
  border-radius: 10px;
  padding: 12px 14px;
  overflow: hidden;
}
.sp-kpi::before {
  content: '';
  position: absolute;
  top: 0; left: 12px; right: 12px; height: 1px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  opacity: 0.5;
}

.sp-kpi-top {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 12px; color: #9fc3f0;
}
.sp-kpi-na-tag {
  font-family: 'Consolas', monospace;
  font-size: 11px; color: #ff8b3d;
  background: rgba(255, 139, 61, 0.15);
  border: 1px solid rgba(255, 139, 61, 0.4);
  padding: 1px 6px; border-radius: 3px;
}

.sp-kpi-val {
  font-family: 'Consolas', monospace;
  font-size: 26px; font-weight: 700; color: #fff;
  margin: 4px 0 2px; line-height: 1.1;
  display: flex; align-items: baseline; gap: 4px;
}
.sp-kpi-num.is-na { font-size: 20px; color: #ff8b3d; }
.sp-kpi-u { font-size: 12px; font-weight: 400; color: #9fc3f0; }

.sp-kpi-sub { font-size: 11px; color: #6f93c6; }

.sp-kpi.up   .sp-kpi-num { color: #2ee6a6; }
.sp-kpi.dn   .sp-kpi-num { color: #ff4d5e; }
.sp-kpi.warn .sp-kpi-num { color: #ffc53d; }

.sp-kpi-src {
  margin-top: 8px;
  font-size: 10.5px; color: #6f93c6; line-height: 1.5;
  border-top: 1px dashed rgba(28, 74, 158, 0.5);
  padding-top: 6px;
}
.sp-kpi-src b { color: #59a9ff; font-weight: 600; }
.sp-kpi-fx {
  display: block;
  font-family: 'Consolas', monospace;
  font-size: 10px; color: #ffce7a;
  background: rgba(255, 197, 61, 0.06);
  border-left: 2px solid rgba(255, 197, 61, 0.5);
  padding: 2px 6px; margin-top: 3px; border-radius: 0 3px 3px 0;
}

@media (max-width: 1280px) {
  .sp-kpi-row { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .sp-kpi-row { grid-template-columns: repeat(2, 1fr); }
}
</style>
