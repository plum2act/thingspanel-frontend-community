<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { $t } from '@/locales'
import { getLatestTelemetryData } from '@/service/api'
import { useDeviceStatusWebSocket } from '@/utils/deviceStatusWebSocket'
import { useRouterPush } from '@/hooks/common/router'

defineOptions({ name: 'HomeDeviceFeed' })

interface TelemetryItem {
  key: string
  label: string | null
  unit: string | null
  value: any
}

interface DeviceData {
  device_id: string
  device_name: string
  is_online: number
  last_push_time: string
  telemetry_data: TelemetryItem[]
}

const MAX = 8
const devices = ref<DeviceData[]>([])

// 设备类型图标映射(按 device_name 关键字)
function deviceKind(name: string): { icon: string; cls: string } {
  const n = (name || '').toUpperCase()
  if (n.includes('MCCB')) return { icon: '⚡', cls: 'mccb' }
  if (n.includes('OIL')) return { icon: '🛢', cls: 'oil' }
  if (n.includes('STD')) return { icon: '📊', cls: 'std' }
  return { icon: '📦', cls: 'default' }
}

// 取每个设备前 3 个遥测项展示
function topMetrics(d: DeviceData) {
  return (d.telemetry_data || []).slice(0, 3).map(m => ({
    label: m.label || m.key,
    value: m.value,
    unit: m.unit || ''
  }))
}

function fmtMetrics(d: DeviceData) {
  return topMetrics(d)
    .map(m => `${m.label} ${m.value}${m.unit}`)
    .join(' · ')
}

async function refresh() {
  try {
    const resp: any = await getLatestTelemetryData()
    if (resp?.error) return
    const list: DeviceData[] = Array.isArray(resp?.data) ? resp.data : []
    devices.value = list.slice(0, MAX)
    // (重)订阅 WS 在线状态
    subscribeWs()
  } catch (e) {
    // 静默
  }
}

// WebSocket 在线状态
const { connect, disconnect } = useDeviceStatusWebSocket()

function subscribeWs() {
  const ids = devices.value.map(d => d.device_id).filter(Boolean)
  if (ids.length === 0) return
  try {
    connect(ids, (deviceId, isOnline) => {
      const target = devices.value.find(d => d.device_id === deviceId)
      if (target) target.is_online = isOnline ? 1 : 0
    })
  } catch (e) {
    // WS 失败不影响轮询
  }
}

const { routerPushByKey } = useRouterPush()

function goDeviceList() {
  routerPushByKey('device_manage')
}

onBeforeUnmount(() => {
  try {
    disconnect()
  } catch (e) {
    /* noop */
  }
})

refresh()
defineExpose({ refresh })
</script>

<template>
  <div class="home-card feed-card">
    <div class="card-head">
      <h3><span class="bar"></span>{{ $t('home.deviceFeed.title') }}</h3>
      <a class="view-all" @click="goDeviceList">{{ $t('home.deviceFeed.viewAll') }} →</a>
    </div>

    <div v-if="devices.length === 0" class="empty">{{ $t('home.deviceFeed.noData') }}</div>

    <div v-for="d in devices" :key="d.device_id" class="dev-row">
      <div :class="['dev-ico', deviceKind(d.device_name).cls]">{{ deviceKind(d.device_name).icon }}</div>
      <div class="dev-info">
        <div class="dev-name">{{ d.device_name }}</div>
        <div class="dev-metrics">{{ fmtMetrics(d) }}</div>
      </div>
      <span :class="['dev-tag', d.is_online === 1 ? 'on' : 'off']">
        {{ d.is_online === 1 ? $t('home.deviceFeed.online') : $t('home.deviceFeed.offline') }}
      </span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.feed-card {
  padding: 18px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.card-head h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.bar {
  width: 3px;
  height: 14px;
  background: #646cff;
  border-radius: 2px;
  display: inline-block;
}

.view-all {
  font-size: 12px;
  color: #646cff;
  cursor: pointer;
}

.empty {
  padding: 32px 0;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}

.dev-row {
  display: grid;
  grid-template-columns: 36px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #f1f5f9;
}

.dev-row:first-of-type {
  border-top: none;
}

.dev-ico {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.dev-ico.mccb {
  background: rgba(100, 108, 255, 0.12);
  color: #646cff;
}

.dev-ico.oil {
  background: rgba(245, 158, 11, 0.14);
  color: #f59e0b;
}

.dev-ico.std {
  background: rgba(16, 185, 129, 0.14);
  color: #10b981;
}

.dev-ico.default {
  background: rgba(100, 116, 139, 0.14);
  color: #64748b;
}

.dev-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.dev-metrics {
  font-size: 11px;
  color: #64748b;
  margin-top: 3px;
}

.dev-tag {
  font-size: 10px;
  padding: 3px 9px;
  border-radius: 10px;
  font-weight: 600;
}

.dev-tag.on {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.dev-tag.off {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}
</style>
