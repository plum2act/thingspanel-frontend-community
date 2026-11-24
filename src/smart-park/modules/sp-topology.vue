<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { fmtNum, SP_STATE_KEY, type SpState } from '../sp-data'

defineOptions({ name: 'SpTopology' })

const sp = inject<SpState>(SP_STATE_KEY)!

// 变压器:真实油浸装置(最多 2 台);不足 2 台补占位
const tfs = computed(() => {
  const list = sp.transformers.slice(0, 2)
  while (list.length < 2) {
    list.push({ name: `#${list.length + 1}T`, online: false, oilTemp: null, oilPressure: null, loadRate: null })
  }
  return list
})

// 分路:真实低压模块电流(最多 6 条)
const feeders = computed(() => {
  const list = sp.feeders.slice(0, 6).map(f => ({
    name: f.name,
    current: f.current,
    status: !f.online ? 'poweroff' : 'normal'
  }))
  while (list.length < 6) {
    list.push({ name: `F${list.length + 1}`, current: null, status: 'na' })
  }
  return list
})

const NA = () => $t('smartPark.common.na')

function tfStatusText(t: { oilTemp: number | null; oilPressure: number | null }) {
  const temp = t.oilTemp !== null ? `${fmtNum(t.oilTemp, 1)}℃` : NA()
  const press = t.oilPressure !== null ? `${fmtNum(t.oilPressure, 1)}kPa` : NA()
  return `${$t('smartPark.transformer.oilTemp')} ${temp} · ${$t('smartPark.transformer.pressure')} ${press}`
}
</script>

<template>
  <div class="sp-topo">
    <svg
      viewBox="0 0 640 280"
      class="sp-topo-svg"
    >
      <defs>
        <linearGradient
          id="spBus"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
        >
          <stop
            offset="0"
            stop-color="#ff8b3d"
          />
          <stop
            offset=".5"
            stop-color="#ff4d5e"
          />
          <stop
            offset="1"
            stop-color="#ff8b3d"
          />
        </linearGradient>
      </defs>

      <!-- 园区底座 -->
      <ellipse
        cx="320"
        cy="245"
        rx="300"
        ry="28"
        fill="rgba(20,60,130,.35)"
      />
      <text
        x="320"
        y="266"
        text-anchor="middle"
        fill="#6f93c6"
        font-size="11"
      >{{ $t('smartPark.topbar.demo') }} · {{ $t('smartPark.topbar.transformers') }} · {{ $t('smartPark.topbar.feeders') }}</text>

      <!-- 10kV 进线 -->
      <line
        x1="40"
        y1="60"
        x2="180"
        y2="60"
        stroke="#ffc53d"
        stroke-width="2.5"
      />
      <text
        x="42"
        y="50"
        fill="#ffc53d"
        font-size="11"
      >{{ $t('smartPark.topology.tenKvIn') }}</text>

      <!-- 变压器 ×2 -->
      <template
        v-for="(t, i) in tfs"
        :key="i"
      >
        <g :transform="`translate(185,${30 + i * 80})`">
          <rect
            x="0"
            y="0"
            width="90"
            height="60"
            rx="6"
            fill="#0e2b5c"
            stroke="#2a8af0"
            stroke-width="1.5"
          />
          <circle
            cx="28"
            cy="22"
            r="10"
            fill="none"
            stroke="#00d4ff"
            stroke-width="2"
          />
          <circle
            cx="62"
            cy="22"
            r="10"
            fill="none"
            stroke="#00d4ff"
            stroke-width="2"
          />
          <circle
            cx="45"
            cy="46"
            r="6"
            fill="#2a8af0"
          />
          <text
            x="45"
            y="12"
            text-anchor="middle"
            fill="#9fc3f0"
            font-size="10"
          >{{ `${i + 1}#T` }}</text>
        </g>
        <!-- 状态行(油温/压力,无数据 NA) -->
        <text
          :x="285"
          :y="50 + i * 80"
          fill="#2ee6a6"
          font-size="11"
          font-family="Consolas"
        >{{ tfStatusText(t) }}</text>
        <text
          :x="285"
          :y="66 + i * 80"
          fill="#6f93c6"
          font-size="11"
          font-family="Consolas"
        >{{ $t('smartPark.transformer.loadRate') }} {{ NA() }} · {{ t.online ? $t('smartPark.topology.normal') : NA() }}</text>
      </template>

      <!-- 0.4kV 母线 -->
      <rect
        x="120"
        y="200"
        width="440"
        height="9"
        rx="2"
        fill="url(#spBus)"
      />
      <text
        x="120"
        y="224"
        fill="#ff8b3d"
        font-size="11"
      >{{ $t('smartPark.topology.busLow') }}</text>

      <!-- 出线:真实分路电流 -->
      <g
        font-size="10"
        font-family="Consolas"
      >
        <template
          v-for="(f, i) in feeders"
          :key="i"
        >
          <line
            :x1="150 + i * 80"
            y1="209"
            :x2="150 + i * 80"
            y2="196"
            :stroke="f.status === 'poweroff' ? '#ff4d5e' : (f.status === 'na' ? '#4a5a75' : '#2ee6a6')"
            stroke-width="2"
          />
          <rect
            :x="144 + i * 80"
            y="182"
            width="12"
            height="14"
            :fill="f.status === 'poweroff' ? '#ff4d5e' : (f.status === 'na' ? '#4a5a75' : '#2ee6a6')"
          />
          <text
            :x="138 + i * 80"
            y="176"
            :fill="f.status === 'poweroff' ? '#ff4d5e' : (f.status === 'na' ? '#6f93c6' : '#e8f4ff')"
          >
            {{ (f.name.length > 8 ? f.name.slice(0, 8) : f.name) }} {{ f.current !== null ? fmtNum(f.current, 1) + 'A' : NA() }}{{ f.status === 'poweroff' ? ' ' + $t('smartPark.topology.powerOff') : '' }}
          </text>
        </template>
      </g>
    </svg>
  </div>
</template>

<style lang="scss" scoped>
.sp-topo {
  width: 100%;
  height: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sp-topo-svg {
  width: 100%;
  height: 100%;
}
</style>
