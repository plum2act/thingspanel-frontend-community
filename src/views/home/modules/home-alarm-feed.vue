<script setup lang="ts">
import { ref } from 'vue'
import { $t } from '@/locales'
import { infoList } from '@/service/api/alarm'
import { useRouterPush } from '@/hooks/common/router'

defineOptions({ name: 'HomeAlarmFeed' })

// 实际告警记录字段(与 /alarm/info/history 一致,经 alarm-configuration.vue / give-an-alarm.vue 核实):
// name(告警名) / content(告警原因) / alarm_status('H'|'M'|'L'|'N',触发态严重度) /
// create_at(时间戳,注意非 created_at) / description / alarm_config_name
// 注:alarm_level 是 /alarm/config 配置态字段,告警记录用 alarm_status。
interface AlarmItem {
  id?: string
  name?: string
  content?: string
  description?: string
  alarm_status?: string // 'H' | 'M' | 'L' | 'N' | 其它
  alarm_level?: string // 兼容配置态回写,优先级低于 alarm_status
  create_at?: string
  created_at?: string // 兼容
  alarm_config_name?: string
  [k: string]: any
}

const alarms = ref<AlarmItem[]>([])

type Sev = 'high' | 'mid' | 'low' | 'unknown'
function severity(a: AlarmItem): Sev {
  // 告警记录优先读 alarm_status,回退 alarm_level
  const level = a.alarm_status || a.alarm_level || ''
  const l = String(level).toUpperCase()
  if (l === 'H') return 'high'
  if (l === 'M') return 'mid'
  if (l === 'L') return 'low'
  return 'unknown'
}

const sevDotKey: Record<Sev, string> = {
  high: 'home.alarmFeed.severityHigh',
  mid: 'home.alarmFeed.severityMid',
  low: 'home.alarmFeed.severityLow',
  unknown: 'home.alarmFeed.severityUnknown'
}

function alarmMessage(a: AlarmItem): string {
  return a.content || a.name || a.alarm_config_name || $t('home.alarmFeed.severityUnknown')
}

function alarmTime(a: AlarmItem): string {
  const raw = a.create_at || a.created_at
  if (!raw) return ''
  try {
    const d = new Date(raw)
    if (isNaN(d.getTime())) return ''
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const hh = String(d.getHours()).padStart(2, '0')
    const mi = String(d.getMinutes()).padStart(2, '0')
    return `${mm}-${dd} ${hh}:${mi}`
  } catch {
    return ''
  }
}

async function refresh() {
  try {
    const resp: any = await infoList({ page: 1, page_size: 5 })
    const list: AlarmItem[] = resp?.data?.list || resp?.data || []
    alarms.value = Array.isArray(list) ? list.slice(0, 5) : []
  } catch (e) {
    // 静默
  }
}

const { routerPushByKey } = useRouterPush()
function goAlarmCenter() {
  routerPushByKey('alarm_warning-message')
}

refresh()
defineExpose({ refresh })
</script>

<template>
  <div class="home-card alarm-card">
    <div class="card-head">
      <h3><span class="bar"></span>{{ $t('home.alarmFeed.title') }}</h3>
      <a class="view-all" @click="goAlarmCenter">{{ $t('home.alarmFeed.viewAll') }} →</a>
    </div>

    <div v-if="alarms.length === 0" class="empty">{{ $t('home.alarmFeed.noData') }}</div>

    <div v-for="(a, i) in alarms" :key="a.id || i" class="al-row">
      <div class="al-top">
        <span :class="['al-dot', severity(a)]"></span>
        <span class="al-msg">{{ alarmMessage(a) }}</span>
        <span :class="['al-sev', severity(a)]">{{ $t(sevDotKey[severity(a)]) }}</span>
      </div>
      <div v-if="alarmTime(a)" class="al-meta">{{ alarmTime(a) }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.alarm-card { padding: 18px; }
.card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.card-head h3 { margin: 0; font-size: 14px; font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; }
.bar { width: 3px; height: 14px; background: #646cff; border-radius: 2px; display: inline-block; }
.view-all { font-size: 12px; color: #646cff; cursor: pointer; }

.empty { padding: 32px 0; text-align: center; font-size: 12px; color: #94a3b8; }

.al-row { padding: 11px 0; border-top: 1px solid #f1f5f9; }
.al-row:first-of-type { border-top: none; }

.al-top { display: flex; align-items: center; gap: 8px; }
.al-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.al-dot.high { background: #ef4444; box-shadow: 0 0 6px rgba(239, 68, 68, 0.6); }
.al-dot.mid { background: #f59e0b; }
.al-dot.low { background: #3b82f6; }
.al-dot.unknown { background: #94a3b8; }

.al-msg { font-size: 12px; color: #1e293b; font-weight: 500; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.al-sev { font-size: 9px; padding: 1px 6px; border-radius: 4px; flex-shrink: 0; }
.al-sev.high { background: rgba(239, 68, 68, 0.1); color: #dc2626; }
.al-sev.mid { background: rgba(245, 158, 11, 0.12); color: #d97706; }
.al-sev.low { background: rgba(59, 130, 246, 0.1); color: #2563eb; }
.al-sev.unknown { background: #f1f5f9; color: #64748b; }

.al-meta { font-size: 10px; color: #94a3b8; margin-top: 4px; margin-left: 16px; }
</style>
