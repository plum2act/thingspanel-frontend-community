<script setup lang="ts">
import { ref, computed } from 'vue'
import { $t } from '@/locales'
import { useAuthStore } from '@/store/modules/auth'
import { sumData, totalNumber, getAlarmCount } from '@/service/api'

defineOptions({ name: 'HomeKpi' })

const emit = defineEmits<{ 'alarm-count': [count: number] }>()

const authStore = useAuthStore()

const deviceTotal = ref(0)
const deviceOn = ref(0)
const alarmDevice = ref(0)

const deviceOff = computed(() => Math.max(0, deviceTotal.value - deviceOn.value))
const onlineRate = computed(() =>
  deviceTotal.value > 0 ? Math.round((deviceOn.value / deviceTotal.value) * 100) : 0
)

async function refresh() {
  try {
    const isTenant = authStore.userInfo?.authority === 'TENANT_ADMIN'
    const resp: any = isTenant ? await sumData() : await totalNumber()
    if (resp?.data) {
      deviceTotal.value = Number(resp.data.device_total) || 0
      deviceOn.value = Number(resp.data.device_on) || 0
    }
  } catch (e) {
    // 静默:首页 KPI 失败不应阻塞渲染
  }
  try {
    const ac: any = await getAlarmCount()
    const count = Number(ac?.data?.alarm_device_total) || 0
    alarmDevice.value = count
    emit('alarm-count', count)
  } catch (e) {
    // 静默
  }
}

refresh()
defineExpose({ refresh })
</script>

<template>
  <div class="home-kpi-row">
    <div class="kpi-tile indigo">
      <div class="kpi-top">
        <span class="kpi-lbl">{{ $t('home.kpi.deviceTotal') }}</span>
        <span class="kpi-ico">📦</span>
      </div>
      <div class="kpi-num">{{ deviceTotal }}</div>
      <div class="kpi-sub">{{ $t('home.kpiSub.deviceTotalSub') }}</div>
    </div>
    <div class="kpi-tile green">
      <div class="kpi-top">
        <span class="kpi-lbl">{{ $t('home.kpi.online') }}</span>
        <span class="kpi-ico">🟢</span>
      </div>
      <div class="kpi-num">{{ deviceOn }}</div>
      <div class="kpi-sub">{{ $t('home.kpiSub.onlineRate', { rate: onlineRate }) }}</div>
    </div>
    <div class="kpi-tile slate">
      <div class="kpi-top">
        <span class="kpi-lbl">{{ $t('home.kpi.offline') }}</span>
        <span class="kpi-ico">⚪</span>
      </div>
      <div class="kpi-num">{{ deviceOff }}</div>
      <div class="kpi-sub">{{ $t('home.kpiSub.needCheck') }}</div>
    </div>
    <div class="kpi-tile amber">
      <div class="kpi-top">
        <span class="kpi-lbl">{{ $t('home.kpi.alarmDevice') }}</span>
        <span class="kpi-ico">🔔</span>
      </div>
      <div class="kpi-num">{{ alarmDevice }}</div>
      <div class="kpi-sub">{{ $t('home.kpiSub.unhandled') }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.kpi-tile {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  padding: 18px;
  color: #fff;
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.18);
}

.kpi-tile.indigo { background: linear-gradient(135deg, #646cff, #8b5cf6); }
.kpi-tile.green  { background: linear-gradient(135deg, #10b981, #34d399); }
.kpi-tile.slate  { background: linear-gradient(135deg, #64748b, #94a3b8); }
.kpi-tile.amber  { background: linear-gradient(135deg, #f59e0b, #f97316); }

.kpi-tile::after {
  content: '';
  position: absolute;
  right: -20px;
  bottom: -20px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
}

.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.kpi-lbl { font-size: 12px; opacity: 0.9; }
.kpi-ico { font-size: 20px; opacity: 0.55; }
.kpi-num { font-size: 30px; font-weight: 800; line-height: 1.1; margin-top: 14px; }
.kpi-sub { font-size: 11px; opacity: 0.85; margin-top: 6px; }

@media (max-width: 768px) {
  .home-kpi-row { grid-template-columns: repeat(2, 1fr); }
}
</style>
