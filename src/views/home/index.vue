<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useIntervalFn } from '@vueuse/core'
import ThingsVisAppFrame from '@/components/thingsvis/ThingsVisAppFrame.vue'
import { getThingsVisHomeDashboard, type ThingsVisHomeDashboard } from '@/service/api/thingsvis'
import { isSysAdminUser } from '@/utils/thingsvis/space'
import {
  clearThingsVisHomeCache,
  readThingsVisHomeCache,
  writeThingsVisHomeCache
} from '@/utils/thingsvis/home-cache'

import HomeHeader from './modules/home-header.vue'
import HomeKpi from './modules/home-kpi.vue'
import HomeTrend from './modules/home-trend.vue'
import HomeDeviceFeed from './modules/home-device-feed.vue'
import HomeAlarmFeed from './modules/home-alarm-feed.vue'
import HomeQuickEntries from './modules/home-quick-entries.vue'

defineOptions({ name: 'Home' })

// ===== ThingsVis 兜底分支(保留现有逻辑)=====
const thingsVisHome = ref<ThingsVisHomeDashboard | null>(null)
const useThingsVis = ref(false)
const isHomeResolving = ref(false)

function isCompleteThingsVisDashboard(d?: ThingsVisHomeDashboard | null): boolean {
  if (!d) return false
  if (!d.canvasConfig) return false
  if (!Array.isArray(d.nodes) || d.nodes.length === 0) return false
  if (!Array.isArray(d.dataSources) || d.dataSources.length === 0) return false
  return true
}

async function checkThingsVisAvailable(): Promise<boolean> {
  try {
    const c = new AbortController()
    const id = setTimeout(() => c.abort(), 3000)
    const r = await fetch('/thingsvis-api/health', { method: 'GET', signal: c.signal })
    clearTimeout(id)
    return r.ok
  } catch {
    return false
  }
}

async function resolveThingsVis() {
  if (isHomeResolving.value) return
  isHomeResolving.value = true
  try {
    const cached = readThingsVisHomeCache()
    if (cached?.state === 'thingsvis' && isCompleteThingsVisDashboard(cached.dashboard)) {
      thingsVisHome.value = cached.dashboard ?? null
      useThingsVis.value = true
      return
    }
    const isSysAdmin = isSysAdminUser()
    const available = await checkThingsVisAvailable()
    if (!available) return
    const { error, data: payload } = await getThingsVisHomeDashboard()
    const data = payload?.data ?? null
    if (error || !data) {
      writeThingsVisHomeCache(isSysAdmin ? 'sysadmin-setup' : 'classic')
      return
    }
    if (isCompleteThingsVisDashboard(data)) {
      thingsVisHome.value = data
      useThingsVis.value = true
      writeThingsVisHomeCache('thingsvis', data)
    } else {
      writeThingsVisHomeCache(isSysAdmin ? 'sysadmin-setup' : 'classic')
    }
  } finally {
    isHomeResolving.value = false
  }
}

// Clear cache on logout / user switch (best-effort)
function handleAuthChange() {
  clearThingsVisHomeCache()
  thingsVisHome.value = null
  useThingsVis.value = false
}

// ===== 经典租户首页 =====
const alarmCount = ref(0)

// 模板引用 —— 调各模块的 refresh()
const kpiRef = ref<InstanceType<typeof HomeKpi> | null>(null)
const trendRef = ref<InstanceType<typeof HomeTrend> | null>(null)
const feedRef = ref<InstanceType<typeof HomeDeviceFeed> | null>(null)
const alarmRef = ref<InstanceType<typeof HomeAlarmFeed> | null>(null)

function onAlarmCount(count: number) {
  alarmCount.value = count
}

async function refreshAll() {
  await Promise.allSettled([
    kpiRef.value?.refresh(),
    trendRef.value?.refresh(),
    feedRef.value?.refresh(),
    alarmRef.value?.refresh()
  ])
}

// 30s 自动刷新
useIntervalFn(refreshAll, 30_000)

onMounted(() => {
  // 模块自身 onMounted 已触发首次 fetch;这里并行探测 ThingsVis 兜底
  resolveThingsVis()
  window.addEventListener('yaems:auth-changed', handleAuthChange)
})

onBeforeUnmount(() => {
  // 各模块自管 WS disconnect
  window.removeEventListener('yaems:auth-changed', handleAuthChange)
})
</script>

<template>
  <div class="home-root">
    <!-- ThingsVis 兜底:管理员配置了 home dashboard 时取代经典首页 -->
    <ThingsVisAppFrame
      v-if="useThingsVis && thingsVisHome"
      :id="thingsVisHome.id"
      :schema="{
        id: thingsVisHome.id,
        name: thingsVisHome.name,
        canvasConfig: thingsVisHome.canvasConfig,
        nodes: thingsVisHome.nodes,
        dataSources: thingsVisHome.dataSources
      }"
    />

    <!-- 经典租户首页 -->
    <div v-else class="home-classic">
      <HomeHeader :alarm-count="alarmCount" @refresh="refreshAll" />

      <HomeKpi ref="kpiRef" @alarm-count="onAlarmCount" />

      <HomeTrend ref="trendRef" />

      <div class="home-two">
        <HomeDeviceFeed ref="feedRef" />
        <HomeAlarmFeed ref="alarmRef" />
      </div>

      <HomeQuickEntries />
    </div>
  </div>
</template>

<style lang="scss">
/* 全局(非 scoped):首页容器 + 共享卡片底色 */
.home-root {
  min-height: 100%;
  background: #f5f7fb;
}

.home-classic {
  max-width: 1240px;
  margin: 0 auto;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.home-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 18px rgba(100, 108, 255, 0.07);
}

.home-two {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}

@media (max-width: 992px) {
  .home-two { grid-template-columns: 1fr; }
}
</style>

<style scoped>
.home-root { color: #1f2937; }
</style>
