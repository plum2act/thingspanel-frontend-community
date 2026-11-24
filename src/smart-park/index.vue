<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { $t } from '@/locales'
import { useIntervalFn } from '@vueuse/core'

import SpKpi      from './modules/sp-kpi.vue'
import SpTfPie    from './modules/sp-tf-pie.vue'
import SpTopology from './modules/sp-topology.vue'
import SpFeederBar from './modules/sp-feeder-bar.vue'
import SpTrend    from './modules/sp-trend.vue'
import SpFeePie   from './modules/sp-fee-pie.vue'
import SpEventLog from './modules/sp-event-log.vue'
import SpDemand   from './modules/sp-demand.vue'
import SpFooter   from './modules/sp-footer.vue'

import { createSpState, refreshSpData, setSelectedDevice, SP_STATE_KEY } from './sp-data'

defineOptions({ name: 'SmartParkPopup' })

// ===== 数据层:全部指标走后端 API,取不到显示 NA =====
const spState = createSpState()
provide(SP_STATE_KEY, spState)

const loading = ref(true)
async function refreshAll() {
  loading.value = true
  await refreshSpData(spState)
  loading.value = false
}
// 30s 自动刷新
useIntervalFn(refreshAll, 30_000)

// 时钟(每 1s 刷新)
const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 1000)
  refreshAll()
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })

function pad(n: number) { return String(n).padStart(2, '0') }
const clock = () => `${now.value.getFullYear()}-${pad(now.value.getMonth() + 1)}-${pad(now.value.getDate())} ${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(now.value.getSeconds())}`

// 当前周期
const period = ref<'today' | 'month' | 'year'>('today')
function setPeriod(p: 'today' | 'month' | 'year') { period.value = p }

// 变压器/设备选择:下拉为后端实际设备,选中后指标按设备重算
function onDeviceChange(e: Event) {
  setSelectedDevice(spState, (e.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="sp-root">
    <!-- =============== 顶部栏 =============== -->
    <header class="sp-topbar">
      <div class="sp-logo">
        <svg
          width="30"
          height="30"
          viewBox="0 0 30 30"
        >
          <polygon
            points="17,2 27,8 27,22 17,28 7,22 7,8"
            fill="none"
            stroke="#00d4ff"
            stroke-width="1.6"
          />
          <polygon
            points="17,8 22,11 22,19 17,22 12,19 12,11"
            fill="#2a8af0"
          />
          <path
            d="M17 8 L12 11 M17 8 L22 11"
            stroke="#00d4ff"
            stroke-width="1"
          />
          <circle
            cx="17"
            cy="15"
            r="2.2"
            fill="#00d4ff"
          />
        </svg>
        <div>
          <div class="sp-title">{{ $t('smartPark.topbar.title') }}</div>
          <div class="sp-sub">{{ $t('smartPark.topbar.subtitle') }}</div>
        </div>
      </div>

      <div class="sp-meta">
        <span class="sp-meta-item">
          <span class="sp-dot live" />{{ $t('smartPark.topbar.refreshHint') }}
        </span>
        <span class="sp-clock">{{ clock() }}</span>
      </div>
    </header>

    <!-- =============== 工具栏 =============== -->
    <div class="sp-toolbar">
      <span class="sp-pill">
        {{ $t('smartPark.topbar.demo') }} · {{ $t('smartPark.topbar.transformers') }} · {{ $t('smartPark.topbar.feeders') }}
      </span>

      <label>{{ $t('smartPark.topbar.period') }}</label>
      <select
        class="sp-sel"
        :value="period"
        @change="setPeriod(($event.target as HTMLSelectElement).value as 'today' | 'month' | 'year')"
      >
        <option value="today">{{ $t('smartPark.topbar.today') }}</option>
        <option value="month">{{ $t('smartPark.topbar.month') }}</option>
        <option value="year">{{ $t('smartPark.topbar.year') }}</option>
      </select>

      <label>{{ $t('smartPark.demand.tfLabel') }}</label>
      <select
        class="sp-sel"
        :value="spState.selectedDevice"
        @change="onDeviceChange"
      >
        <option value="">{{ $t('smartPark.topbar.allDevices') }}</option>
        <option
          v-for="d in spState.deviceOptions"
          :key="d.id"
          :value="d.id"
        >
          {{ d.name }}{{ d.isTf ? '（变压器）' : '' }}{{ d.online ? '' : ' · 离线' }}
        </option>
      </select>

      <span
        v-if="spState.updatedAt"
        class="sp-updated"
      >{{ $t('smartPark.trend24h.updatedAt', { time: spState.updatedAt }) }}</span>
    </div>

    <!-- =============== S1: 6 KPI 行 =============== -->
    <SpKpi />

    <!-- =============== S1 第二行:变压器饼图 + 园区拓扑 + 分路负荷柱图 =============== -->
    <div class="sp-row sp-row-3">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.transformer.title') }}
          <span class="sp-rt">{{ $t('smartPark.transformer.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-260">
          <SpTfPie />
        </div>
      </div>

      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.topology.title') }}
          <span class="sp-rt">{{ $t('smartPark.topology.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-260">
          <SpTopology />
        </div>
      </div>

      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.loadRank.title') }}
          <span class="sp-rt">{{ $t('smartPark.loadRank.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-260">
          <SpFeederBar />
        </div>
      </div>
    </div>

    <!-- =============== S1 第三行:24h 趋势 + 峰谷/分路占比 + 事件滚动 =============== -->
    <div class="sp-row sp-row-3-tight">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.trend24h.title') }}
          <span class="sp-rt">{{ $t('smartPark.trend24h.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-200">
          <SpTrend />
        </div>
      </div>

      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.feeShare.title') }}
          <span class="sp-rt">{{ $t('smartPark.feeShare.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-200">
          <SpFeePie />
        </div>
      </div>

      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />{{ $t('smartPark.eventLog.title') }}
          <span class="sp-rt">{{ $t('smartPark.eventLog.subtitle') }}</span>
        </div>
        <div class="sp-panel-bd sp-h-200">
          <SpEventLog />
        </div>
      </div>
    </div>

    <!-- =============== S4: 变压器需量查询 =============== -->
    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />{{ $t('smartPark.demand.title') }}
        <span class="sp-rt">{{ $t('smartPark.demand.subtitle') }}</span>
      </div>
      <div class="sp-panel-bd">
        <SpDemand />
      </div>
    </div>

    <!-- =============== 折叠:数据来源说明 =============== -->
    <SpFooter />
  </div>
</template>

<style lang="scss">
/* ============================================================
   智慧园区电力驾驶舱 — 深色科技大屏
   ============================================================ */
.sp-root {
  min-height: 100%;
  padding: 14px 18px 30px;
  background:
    radial-gradient(ellipse at top, rgba(42, 138, 240, 0.14) 0%, transparent 60%),
    linear-gradient(180deg, #050b1c 0%, #0a1a3a 100%);
  color: #e8f4ff;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 1600px;
  margin: 0 auto;
}

/* ===== 顶部栏 ===== */
.sp-topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px 16px;
  background: linear-gradient(180deg, #0b2a5e 0%, rgba(10, 26, 58, 0.92) 100%);
  border: 1px solid #1c4a9e;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
}
.sp-logo { display: flex; align-items: center; gap: 10px; min-width: 320px; }
.sp-title {
  font-size: 17px; font-weight: 700; letter-spacing: 1px;
  background: linear-gradient(90deg, #7fd8ff, #e8f4ff);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.sp-sub { font-size: 10px; color: #6f93c6; letter-spacing: 1px; margin-top: 1px; }

.sp-meta { margin-left: auto; display: flex; align-items: center; gap: 16px; }
.sp-meta-item { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #9fc3f0; }
.sp-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.sp-dot.live { background: #2ee6a6; box-shadow: 0 0 8px #2ee6a6; }
.sp-clock { font-family: 'Consolas', monospace; font-size: 14px; color: #00d4ff; letter-spacing: 1px; }

/* ===== 工具栏 ===== */
.sp-toolbar {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
  padding: 8px 12px;
  background: rgba(8, 24, 56, 0.75);
  border: 1px solid #123c74;
  border-radius: 8px;
}
.sp-pill {
  display: inline-block; padding: 2px 10px; border-radius: 12px;
  background: rgba(42, 138, 240, 0.15); border: 1px solid rgba(42, 138, 240, 0.5);
  color: #6fb3ff; font-size: 11px; margin-right: 8px;
}
.sp-toolbar label { font-size: 12px; color: #9fc3f0; }
.sp-sel {
  background: #0e2b5c; color: #e8f4ff;
  border: 1px solid #1c4a9e; border-radius: 5px;
  padding: 5px 10px; font-size: 12px; outline: none;
}
.sp-sel:focus { border-color: #00d4ff; }
.sp-updated { margin-left: auto; font-size: 11px; color: #6f93c6; }

/* ===== 面板基类 ===== */
.sp-panel {
  position: relative;
  background: rgba(13, 39, 85, 0.55);
  border: 1px solid #123c74;
  border-radius: 10px;
  overflow: hidden;
  backdrop-filter: blur(6px);
  display: flex; flex-direction: column;
}
.sp-panel::before {
  content: '';
  position: absolute; top: 0; left: 12px; right: 12px; height: 1px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  opacity: 0.55;
}
.sp-panel-hd {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px 4px;
  font-size: 14px; font-weight: 600; color: #dbeeff;
}
.sp-panel-hd .sp-bar {
  width: 4px; height: 14px;
  background: linear-gradient(180deg, #00d4ff, #2a8af0);
  border-radius: 2px;
}
.sp-panel-hd .sp-rt { margin-left: auto; font-size: 11px; font-weight: 400; color: #6f93c6; }
.sp-panel-bd { padding: 8px 12px 12px; flex: 1; }
.sp-h-260 { min-height: 260px; }
.sp-h-200 { min-height: 200px; }

/* ===== NA / 空态通用 ===== */
.sp-na {
  display: flex; align-items: center; justify-content: center;
  width: 100%; height: 100%;
  font-family: 'Consolas', monospace;
  font-size: 16px; color: #ff8b3d;
  background: rgba(255, 139, 61, 0.05);
  border: 1px dashed rgba(255, 139, 61, 0.35);
  border-radius: 8px;
  letter-spacing: 2px;
}

/* ===== 行布局 ===== */
.sp-row { display: grid; gap: 12px; }
.sp-row-3 { grid-template-columns: 26% 48% 26%; }
.sp-row-3-tight { grid-template-columns: 32% 36% 32%; }

@media (max-width: 1280px) {
  .sp-row-3, .sp-row-3-tight { grid-template-columns: 1fr 1fr; }
  .sp-row-3 > :last-child, .sp-row-3-tight > :last-child { grid-column: 1 / -1; }
}
@media (max-width: 768px) {
  .sp-row-3, .sp-row-3-tight { grid-template-columns: 1fr; }
  .sp-logo { min-width: 0; }
  .sp-meta { gap: 8px; flex-wrap: wrap; }
}
</style>

<style scoped>
.sp-root { color: #e8f4ff; }
</style>
