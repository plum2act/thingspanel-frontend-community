<script setup lang="ts">
import { computed, h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  NAlert,
  NButton,
  NCard,
  NDrawer,
  NDrawerContent,
  NDataTable,
  NSelect,
  NSwitch,
  NTabPane,
  NTabs,
  NTag,
  NTooltip
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { getMqttClients, getMqttSessionHistory, getMqttSubscriptions } from '@/service/api/system-mqtt'
import { $t } from '@/locales'

interface MqttClientRow {
  client_id: string
  username: string
  remote_addr: string
  local_addr: string
  connected: boolean
  connected_at: string
  disconnected_at: string
  keep_alive: number
  session_expiry: number
  subscriptions_current: number
  subscriptions_total: number
  packets_received: number
  packets_send: number
  is_device: boolean
  device_name?: string
  tenant_id?: string
  tenant_name?: string
}

interface MqttSubRow {
  client_id: string
  topic_name: string
  qos: number
}

interface SessionHistoryRow {
  id: number
  client_id: string
  username: string
  remote_addr: string
  connected_at: string
  disconnected_at: string | null
  duration_secs: number | null
  reason_code: string
  reason_text: string
  device_name?: string
}

// ==================== 当前会话 ====================
const loading = ref(false)
const rows = ref<MqttClientRow[]>([])
const total = ref(0)
const adminReachable = ref(true)
const adminError = ref('')
const probedAt = ref('')

const autoRefresh = ref(true)
let timer: ReturnType<typeof setInterval> | null = null

const showSubs = ref(false)
const subsLoading = ref(false)
const subsRows = ref<MqttSubRow[]>([])
const subsClientId = ref('')

const fetchClients = async () => {
  loading.value = true
  try {
    const { data, error } = await getMqttClients()
    if (!error && data) {
      rows.value = data.clients || []
      total.value = data.total || 0
      adminReachable.value = data.admin_reachable !== false
      adminError.value = data.admin_error || ''
      probedAt.value = new Date().toLocaleTimeString()
    }
  } finally {
    loading.value = false
  }
}

const openSubs = async (clientId: string) => {
  subsClientId.value = clientId
  showSubs.value = true
  subsLoading.value = true
  try {
    const { data, error } = await getMqttSubscriptions()
    if (!error && data) {
      subsRows.value = (data.subscriptions || []).filter((s: MqttSubRow) => s.client_id === clientId)
    }
  } finally {
    subsLoading.value = false
  }
}

const fmtTime = (s: string | null) => {
  if (!s) return '--'
  try {
    return new Date(s).toLocaleString()
  } catch {
    return s
  }
}

const fmtDuration = (secs: number | null) => {
  if (secs == null) return '--'
  if (secs < 60) return `${secs}s`
  if (secs < 3600) return `${Math.floor(secs / 60)}m${secs % 60}s`
  const h = Math.floor(secs / 3600)
  return `${h}h${Math.floor((secs % 3600) / 60)}m`
}

const columns: DataTableColumns<MqttClientRow> = [
  {
    title: $t('page.manage.systemMqtt.col.clientId'),
    key: 'client_id',
    width: 280,
    ellipsis: { tooltip: true },
    render: row =>
      h('div', { class: 'flex items-center gap-1' }, [
        h('span', { class: 'font-mono text-13px' }, row.client_id),
        row.is_device ? h(NTag, { size: 'small', type: 'success', bordered: false }, { default: () => '设备' }) : null
      ])
  },
  { title: $t('page.manage.systemMqtt.col.username'), key: 'username', width: 120, ellipsis: { tooltip: true } },
  {
    title: $t('page.manage.systemMqtt.col.device'),
    key: 'device_name',
    width: 150,
    ellipsis: { tooltip: true },
    render: row => row.device_name || '--'
  },
  {
    title: $t('page.manage.systemMqtt.col.tenant'),
    key: 'tenant_name',
    width: 130,
    ellipsis: { tooltip: true },
    render: row => row.tenant_name || '--'
  },
  {
    title: $t('page.manage.systemMqtt.col.remote'),
    key: 'remote_addr',
    width: 180,
    ellipsis: { tooltip: true },
    render: row => h('span', { class: 'font-mono text-13px' }, row.remote_addr || '--')
  },
  {
    title: $t('page.manage.systemMqtt.col.status'),
    key: 'connected',
    width: 90,
    render: row =>
      h(
        NTag,
        { size: 'small', type: row.connected ? 'success' : 'default', bordered: false },
        { default: () => (row.connected ? $t('page.manage.systemMqtt.online') : $t('page.manage.systemMqtt.offline')) }
      )
  },
  {
    title: $t('page.manage.systemMqtt.col.connectedAt'),
    key: 'connected_at',
    width: 170,
    render: row => fmtTime(row.connected_at)
  },
  { title: 'KeepAlive(s)', key: 'keep_alive', width: 110 },
  {
    title: $t('page.manage.systemMqtt.col.subs'),
    key: 'subscriptions_current',
    width: 90,
    render: row => `${row.subscriptions_current}`
  },
  {
    title: $t('page.manage.systemMqtt.col.packets'),
    key: 'packets_received',
    width: 140,
    render: row =>
      h(
        NTooltip,
        {},
        {
          trigger: () => h('span', { class: 'font-mono text-13px' }, `↑${row.packets_send} / ↓${row.packets_received}`),
          default: () =>
            `${$t('page.manage.systemMqtt.col.packetsRecv')}: ${row.packets_received}, ${$t('page.manage.systemMqtt.col.packetsSend')}: ${row.packets_send}`
        }
      )
  },
  {
    title: $t('page.manage.systemMqtt.col.actions'),
    key: 'actions',
    width: 160,
    render: row =>
      h('div', { class: 'flex gap-1' }, [
        h(
          NButton,
          { size: 'small', quaternary: true, type: 'primary', onClick: () => openSubs(row.client_id) },
          { default: () => $t('page.manage.systemMqtt.viewSubs') }
        ),
        h(
          NButton,
          {
            size: 'small',
            quaternary: true,
            type: 'info',
            onClick: () => {
              activeTab.value = 'history'
              historyClient.value = row.client_id
              fetchHistory()
            }
          },
          { default: () => $t('page.manage.systemMqtt.viewHistory') }
        )
      ])
  }
]

const subColumns: DataTableColumns<MqttSubRow> = [
  { title: 'Topic', key: 'topic_name', ellipsis: { tooltip: true }, render: row => h('span', { class: 'font-mono text-13px' }, row.topic_name) },
  { title: 'QoS', key: 'qos', width: 70 }
]

const onlineCount = computed(() => rows.value.filter(r => r.connected).length)
const deviceCount = computed(() => rows.value.filter(r => r.is_device).length)

// ==================== 历史会话 ====================
const activeTab = ref('current')
const historyLoading = ref(false)
const historyRows = ref<SessionHistoryRow[]>([])
const historyClient = ref<string | null>(null)

const historyClientOptions = computed(() =>
  rows.value.map(r => ({ label: `${r.client_id.slice(0, 24)}${r.client_id.length > 24 ? '…' : ''} (${r.username})`, value: r.client_id }))
)

const fetchHistory = async () => {
  historyLoading.value = true
  try {
    const { data, error } = await getMqttSessionHistory(historyClient.value || '', 5)
    if (!error && data) {
      historyRows.value = data.sessions || []
    }
  } finally {
    historyLoading.value = false
  }
}

watch(historyClient, () => fetchHistory())

const reasonTagType = (code: string) => {
  if (code === '00' || code === '04') return 'success' as const
  if (code === '8e') return 'warning' as const
  if (code === '8d') return 'error' as const
  return 'default' as const
}

const historyColumns: DataTableColumns<SessionHistoryRow> = [
  {
    title: $t('page.manage.systemMqtt.col.clientId'),
    key: 'client_id',
    width: 260,
    ellipsis: { tooltip: true },
    render: row =>
      h('div', { class: 'flex items-center gap-1' }, [
        h('span', { class: 'font-mono text-13px' }, row.client_id),
        row.device_name ? h(NTag, { size: 'small', type: 'success', bordered: false }, { default: () => row.device_name }) : null
      ])
  },
  { title: $t('page.manage.systemMqtt.col.username'), key: 'username', width: 110, ellipsis: { tooltip: true } },
  {
    title: $t('page.manage.systemMqtt.col.remote'),
    key: 'remote_addr',
    width: 170,
    ellipsis: { tooltip: true },
    render: row => h('span', { class: 'font-mono text-13px' }, row.remote_addr || '--')
  },
  {
    title: $t('page.manage.systemMqtt.col.sessionStart'),
    key: 'connected_at',
    width: 170,
    render: row => fmtTime(row.connected_at)
  },
  {
    title: $t('page.manage.systemMqtt.col.sessionEnd'),
    key: 'disconnected_at',
    width: 170,
    render: row =>
      row.disconnected_at
        ? fmtTime(row.disconnected_at)
        : h(NTag, { size: 'small', type: 'info', bordered: false }, { default: () => $t('page.manage.systemMqtt.inSession') })
  },
  {
    title: $t('page.manage.systemMqtt.col.duration'),
    key: 'duration_secs',
    width: 110,
    render: row => fmtDuration(row.duration_secs)
  },
  {
    title: $t('page.manage.systemMqtt.col.reason'),
    key: 'reason_text',
    minWidth: 260,
    ellipsis: { tooltip: true },
    render: row =>
      h(
        NTooltip,
        {},
        {
          trigger: () =>
            h(
              NTag,
              { size: 'small', type: reasonTagType(row.reason_code), bordered: false },
              { default: () => (row.reason_text ? row.reason_text.slice(0, 60) : '--') }
            ),
          default: () => `${row.reason_code ? `code=${row.reason_code} ` : ''}${row.reason_text || '--'}`
        }
      )
  }
]

// ==================== 生命周期 ====================
const startTimer = () => {
  stopTimer()
  timer = setInterval(fetchClients, 30_000)
}
const stopTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const onAutoRefresh = (v: boolean) => {
  if (v) startTimer()
  else stopTimer()
}

onMounted(() => {
  fetchClients()
  if (autoRefresh.value) startTimer()
})

onBeforeUnmount(stopTimer)
</script>

<template>
  <div class="overflow-hidden">
    <NCard :bordered="false" class="rounded-8px shadow-sm">
      <NTabs v-model:value="activeTab" type="line" animated>
        <NTabPane name="current" :tab="$t('page.manage.systemMqtt.tab.current')">
          <div class="mb-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-16px font-500">{{ $t('page.manage.systemMqtt.title') }}</span>
              <NTag size="small" :bordered="false">
                {{ $t('page.manage.systemMqtt.summary', { total: total, online: onlineCount, device: deviceCount }) }}
              </NTag>
              <NTag v-if="!adminReachable" size="small" type="error" :bordered="false">
                broker admin {{ $t('page.manage.systemMqtt.unreachable') }}
              </NTag>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-12px text-gray-400">{{ probedAt }}</span>
              <span class="text-13px">{{ $t('page.manage.systemMqtt.autoRefresh') }}</span>
              <NSwitch :value="autoRefresh" size="small" @update:value="onAutoRefresh" />
              <NButton size="small" type="primary" :loading="loading" @click="fetchClients">
                {{ $t('page.manage.systemMqtt.refresh') }}
              </NButton>
            </div>
          </div>
          <NAlert v-if="adminError" type="warning" :bordered="false" class="mb-3">
            {{ adminError }}
          </NAlert>
          <NDataTable
            :columns="columns"
            :data="rows"
            :loading="loading"
            :row-key="(r: MqttClientRow) => r.client_id"
            :scroll-x="1600"
            size="small"
            :pagination="false"
          />
        </NTabPane>

        <NTabPane name="history" :tab="$t('page.manage.systemMqtt.tab.history')">
          <div class="mb-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-14px font-500">{{ $t('page.manage.systemMqtt.historyTitle') }}</span>
              <NTag size="small" :bordered="false">{{ $t('page.manage.systemMqtt.historyHint') }}</NTag>
            </div>
            <div class="flex items-center gap-3" style="width: 420px">
              <NSelect
                v-model:value="historyClient"
                clearable
                filterable
                :placeholder="$t('page.manage.systemMqtt.filterClient')"
                :options="historyClientOptions"
                size="small"
              />
              <NButton size="small" :loading="historyLoading" @click="fetchHistory">
                {{ $t('page.manage.systemMqtt.refresh') }}
              </NButton>
            </div>
          </div>
          <NDataTable
            :columns="historyColumns"
            :data="historyRows"
            :loading="historyLoading"
            :row-key="(r: SessionHistoryRow) => r.id"
            :scroll-x="1400"
            size="small"
            :pagination="false"
          />
        </NTabPane>
      </NTabs>
    </NCard>

    <NDrawer v-model:show="showSubs" :width="520">
      <NDrawerContent :title="$t('page.manage.systemMqtt.subsTitle', { id: subsClientId.slice(0, 18) + '…' })" closable>
        <NDataTable
          :columns="subColumns"
          :data="subsRows"
          :loading="subsLoading"
          :row-key="(r: MqttSubRow) => r.topic_name"
          size="small"
          :pagination="false"
        />
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped></style>
