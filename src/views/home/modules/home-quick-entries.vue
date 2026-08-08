<script setup lang="ts">
import { $t } from '@/locales'
import { useRouterPush } from '@/hooks/common/router'

defineOptions({ name: 'HomeQuickEntries' })

const { routerPushByKey } = useRouterPush()

interface Entry {
  route: string
  icon: string
  nameKey: string
  descKey: string
  cls: string
}

const entries: Entry[] = [
  { route: 'device_service-access', icon: '＋', nameKey: 'home.quickEntries.addDevice', descKey: 'home.quickEntries.addDeviceDesc', cls: 'q1' },
  { route: 'device_manage', icon: '📋', nameKey: 'home.quickEntries.deviceList', descKey: 'home.quickEntries.deviceListDesc', cls: 'q2' },
  { route: 'visualization_thingsvis', icon: '📊', nameKey: 'home.quickEntries.visualization', descKey: 'home.quickEntries.visualizationDesc', cls: 'q3' },
  { route: 'alarm_warning-message', icon: '🔔', nameKey: 'home.quickEntries.alarmCenter', descKey: 'home.quickEntries.alarmCenterDesc', cls: 'q4' },
  { route: 'automation_scene-linkage', icon: '⚙', nameKey: 'home.quickEntries.automation', descKey: 'home.quickEntries.automationDesc', cls: 'q5' }
]

function go(route: string) {
  routerPushByKey(route as any)
}
</script>

<template>
  <div class="home-card quick-card">
    <div class="card-head">
      <h3><span class="bar"></span>{{ $t('home.quickEntries.title') }}</h3>
    </div>
    <div class="q-grid">
      <div v-for="e in entries" :key="e.route" class="q-tile" @click="go(e.route)">
        <div :class="['q-ic', e.cls]">{{ e.icon }}</div>
        <div class="q-name">{{ $t(e.nameKey) }}</div>
        <div class="q-desc">{{ $t(e.descKey) }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.quick-card { padding: 18px; }
.card-head { margin-bottom: 14px; }
.card-head h3 { margin: 0; font-size: 14px; font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; }
.bar { width: 3px; height: 14px; background: #646cff; border-radius: 2px; display: inline-block; }

.q-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }

.q-tile {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(100, 108, 255, 0.06);
  border: 1px solid transparent;
  padding: 18px;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s;
}
.q-tile:hover { border-color: #646cff; transform: translateY(-2px); }

.q-ic { width: 42px; height: 42px; border-radius: 11px; margin: 0 auto 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: #fff; }
.q-ic.q1 { background: linear-gradient(135deg, #646cff, #8b5cf6); }
.q-ic.q2 { background: linear-gradient(135deg, #3b82f6, #60a5fa); }
.q-ic.q3 { background: linear-gradient(135deg, #8b5cf6, #a78bfa); }
.q-ic.q4 { background: linear-gradient(135deg, #f59e0b, #f97316); }
.q-ic.q5 { background: linear-gradient(135deg, #10b981, #34d399); }

.q-name { font-size: 12px; color: #1e293b; font-weight: 600; }
.q-desc { font-size: 10px; color: #94a3b8; margin-top: 3px; }

@media (max-width: 768px) {
  .q-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
