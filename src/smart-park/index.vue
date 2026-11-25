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
import SpFooter   from './modules/sp-footer.vue'

import SpScreen2  from './modules/sp-screen2.vue'
import SpScreen3  from './modules/sp-screen3.vue'
import SpScreen4  from './modules/sp-screen4.vue'
import SpScreen5  from './modules/sp-screen5.vue'
import SpScreen6  from './modules/sp-screen6.vue'
import SpScreen7  from './modules/sp-screen7.vue'
import SpScreen8  from './modules/sp-screen8.vue'
import SpScreen9  from './modules/sp-screen9.vue'
import SpScreen10 from './modules/sp-screen10.vue'

import { createSpState, refreshSpData, setSelectedDevice, SP_STATE_KEY } from './sp-data'
import './sp-style.scss'

defineOptions({ name: 'SmartParkPopup' })

// ===== 数据层:S1 指标走后端 API,取不到显示 NA;S2~S10 为设计稿示范数据 =====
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

// ===== 左侧导航:滚动高亮当前屏(设计稿 nav 交互) =====
const NAV_ITEMS = [
  { id: 'sp-s1', num: '01', grp: '总 览', label: '园区总览大屏' },
  { id: 'sp-s2', num: '02', grp: '配电监控', label: '0.4kV 配电系统图' },
  { id: 'sp-s3', num: '03', grp: '配电监控', label: '分路电能量计量' },
  { id: 'sp-s4', num: '04', grp: '配电监控', label: '变压器需量查询' },
  { id: 'sp-s5', num: '05', grp: '配电监控', label: '能耗管理查询分析' },
  { id: 'sp-s6', num: '06', grp: '告警感知', label: '分路故障告警' },
  { id: 'sp-s7', num: '07', grp: '告警感知', label: '停电主动感知' },
  { id: 'sp-s8', num: '08', grp: '变压器监测', label: '运行状态监测' },
  { id: 'sp-s9', num: '09', grp: '变压器监测', label: '历史数据查询' },
  { id: 'sp-s10', num: '10', grp: '开发参考', label: '数据架构与公式总表' }
]
const activeScreen = ref('sp-s1')
let scrollTimer: ReturnType<typeof setTimeout> | null = null

function onScroll() {
  if (scrollTimer) return
  scrollTimer = setTimeout(() => {
    scrollTimer = null
    const screens = document.querySelectorAll<HTMLElement>('.sp-screen')
    const y = window.scrollY + 140
    let cur = screens[0]?.id ?? 'sp-s1'
    screens.forEach(s => { if (s.offsetTop <= y) cur = s.id })
    activeScreen.value = cur
  }, 60)
}
function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="sp-root">
    <!-- =============== 左侧导航(设计稿 #nav) =============== -->
    <nav class="sp-nav">
      <template
        v-for="(item, idx) in NAV_ITEMS"
        :key="item.id"
      >
        <div
          v-if="idx === 0 || NAV_ITEMS[idx - 1].grp !== item.grp"
          class="sp-nav-grp"
        >{{ item.grp }}</div>
        <a
          :class="{ on: activeScreen === item.id }"
          @click="jumpTo(item.id)"
        >
          <span class="sp-num">{{ item.num }}</span>{{ item.label }}
        </a>
      </template>
    </nav>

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

    <div class="sp-main-with-nav">
      <!-- =============== S1: 园区电力设备运行总览大屏 =============== -->
      <section
        id="sp-s1"
        class="sp-screen"
      >
        <div class="sp-screen-hd">
          <span class="sp-no">01</span>
          <h2>园区电力设备运行总览大屏</h2>
          <span class="sp-tip">驾驶舱级一屏总览：供电概况 / 变压器状态 / 低压分路负荷 / 告警与停电事件</span>
        </div>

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
          <span class="sp-updated">数据刷新：15s（实时量） / 5min（统计量）</span>
        </div>

        <!-- KPI 行 -->
        <SpKpi />

        <!-- 主体三行 -->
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
      </section>

      <!-- =============== S2 ~ S10 =============== -->
      <SpScreen2 />
      <SpScreen3 />
      <SpScreen4 />
      <SpScreen5 />
      <SpScreen6 />
      <SpScreen7 />
      <SpScreen8 />
      <SpScreen9 />
      <SpScreen10 />

      <!-- =============== 页脚 =============== -->
      <SpFooter />
    </div>
  </div>
</template>

<style lang="scss">
/* ============================================================
   智慧园区电力驾驶舱 — 深色科技大屏(全局类,子屏组件共用)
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
  margin-bottom: 12px;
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
.sp-row { display: grid; gap: 12px; margin-bottom: 12px; }
.sp-row-3 { grid-template-columns: 26% 48% 26%; }
.sp-row-3-tight { grid-template-columns: 32% 36% 32%; }

@media (max-width: 1280px) {
  .sp-row-3, .sp-row-3-tight { grid-template-columns: 1fr 1fr; }
  .sp-row-3 > :last-child, .sp-row-3-tight > :last-child { grid-column: 1 / -1; }
  .sp-logo { min-width: 0; }
  .sp-meta { gap: 8px; flex-wrap: wrap; }
}
@media (max-width: 768px) {
  .sp-row-3, .sp-row-3-tight { grid-template-columns: 1fr; }
}
</style>

<style scoped>
.sp-root { color: #e8f4ff; }
</style>
