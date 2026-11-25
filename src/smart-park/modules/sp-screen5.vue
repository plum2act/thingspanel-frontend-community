<script setup lang="ts">
/* ============================================================
   S5 能耗管理查询、分析及管理 — 设计稿 05 屏
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S5_KPIS, S5_PIE, S5_RANK, S5_STACK, S5_TREND } from '../sp-design-data'

defineOptions({ name: 'SpScreen5' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}
const barGrad = (c1: string, c2: string) => ({
  type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }]
})

/* 分路/建筑用电占比(双环嵌套) */
const { domRef: pieDom } = useEcharts(() => ({
  tooltip: { trigger: 'item', formatter: '{b}<br/>{c} kWh（{d}%）' },
  series: [
    {
      type: 'pie', radius: ['52%', '70%'], center: ['50%', '52%'],
      label: { color: '#9fc3f0', fontSize: 11, formatter: '{b}\n{d}%' },
      itemStyle: { borderColor: '#0a1a35', borderWidth: 2 },
      data: S5_PIE.feeder.map(d => ({ name: d.name, value: d.value, itemStyle: { color: d.color } }))
    },
    {
      type: 'pie', radius: ['26%', '42%'], center: ['50%', '52%'],
      label: { color: '#c9e2ff', fontSize: 10, formatter: '{b} {d}%' },
      itemStyle: { borderColor: '#0a1a35', borderWidth: 2 },
      data: S5_PIE.usage.map(d => ({ name: d.name, value: d.value, itemStyle: { color: d.color } }))
    }
  ]
}))

/* 日用电量趋势及同比 */
const { domRef: trendDom } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9fc3f0', fontSize: 11 }, top: 2 },
  grid: { left: 56, right: 56, top: 32, bottom: 26 },
  xAxis: { ...AX, type: 'category', data: S5_TREND.days },
  yAxis: [
    { type: 'value', name: 'kWh', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
    { type: 'value', name: '同比%', nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: { show: false } }
  ],
  series: [
    { name: '本期用电量', type: 'bar', barWidth: 16, itemStyle: { color: barGrad('#00d4ff', 'rgba(0,212,255,.15)'), borderRadius: [3, 3, 0, 0] }, data: S5_TREND.current },
    { name: '去年同期', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, itemStyle: { color: '#7a5cff' }, data: S5_TREND.lastYear },
    { name: '同比增减率', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'none', itemStyle: { color: '#ffc53d' }, lineStyle: { width: 2, type: 'dashed' }, data: S5_TREND.yoy }
  ]
}))

/* 峰谷平电量堆叠 */
const { domRef: stackDom } = useEcharts(() => ({
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  legend: { textStyle: { color: '#9fc3f0', fontSize: 11 }, top: 2 },
  grid: { left: 56, right: 30, top: 32, bottom: 26 },
  xAxis: { ...AX, type: 'category', data: S5_STACK.days },
  yAxis: { type: 'value', name: 'kWh', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
  series: [
    { name: '尖峰', type: 'bar', stack: 'e', barWidth: 22, itemStyle: { color: '#ff4d5e' }, data: S5_STACK.sharp },
    { name: '高峰', type: 'bar', stack: 'e', itemStyle: { color: '#ff8b3d' }, data: S5_STACK.peak },
    { name: '平段', type: 'bar', stack: 'e', itemStyle: { color: '#ffc53d' }, data: S5_STACK.flat },
    { name: '低谷', type: 'bar', stack: 'e', itemStyle: { color: barGrad('#2ee6a6', 'rgba(46,230,166,.2)'), borderRadius: [3, 3, 0, 0] }, data: S5_STACK.valley }
  ]
}))

/* 分路用电量排名 Top10 */
const { domRef: rankDom } = useEcharts(() => ({
  tooltip: {},
  grid: { left: 80, right: 48, top: 8, bottom: 24 },
  xAxis: { type: 'value', name: 'kWh', nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
  yAxis: { ...AX, type: 'category', inverse: true, data: S5_RANK.feeders },
  series: [{
    type: 'bar', barWidth: 12,
    label: { show: true, position: 'right', color: '#c9e2ff', fontSize: 10 },
    itemStyle: { color: barGrad('#00d4ff', 'rgba(0,212,255,.1)'), borderRadius: [0, 3, 3, 0] },
    data: S5_RANK.values
  }]
}))
</script>

<template>
  <section
    id="sp-s5"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">05</span>
      <h2>能耗管理查询、分析及管理</h2>
      <span class="sp-tip">按分路/建筑/工序/费率/时段多维查询；支持同比、环比、排名、KPI 对标与节能建议</span>
    </div>

    <div class="sp-toolbar">
      <label>统计对象</label>
      <select class="sp-sel">
        <option>分路</option>
        <option>建筑</option>
        <option>工序/车间</option>
        <option>租户</option>
      </select>
      <label>统计周期</label>
      <select class="sp-sel">
        <option>日</option>
        <option>月</option>
        <option>年</option>
      </select>
      <label>时间范围</label>
      <input
        type="date"
        class="sp-sel"
        value="2026-08-01"
      >
      <input
        type="date"
        class="sp-sel"
        value="2026-08-30"
      >
      <button class="sp-btn">分析</button>
      <button class="sp-btn ghost">能耗对标</button>
      <button class="sp-btn ghost">生成分析报告</button>
      <span class="sp-tip-r">数据来自各分路电能量增量；碳排因子可配置</span>
    </div>

    <div class="sp-row sp-kpi-row4">
      <div
        v-for="k in S5_KPIS"
        :key="k.name"
        class="sp-kpi"
        :class="{ warn: k.warn }"
      >
        <div class="k-name">{{ k.name }}</div>
        <div class="k-val">{{ k.value }}<span class="u">{{ k.unit }}</span></div>
        <div
          v-if="k.trend"
          class="k-trend"
        >{{ k.trend }}</div>
        <div class="sp-src">
          <b>源</b> Σ 分路正向有功电能差值 × CT变比
          <span class="sp-fx">E总 = Σ(E末 − E初) × CTi</span>
        </div>
      </div>
    </div>

    <div class="sp-row s5-grid-1">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />分路用电占比 / 建筑用电占比
        </div>
        <div class="sp-panel-bd sp-h-260">
          <div
            ref="pieDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />日用电量趋势及同比（本区间 vs 上区间）
        </div>
        <div class="sp-panel-bd sp-h-260">
          <div
            ref="trendDom"
            class="sp-chart-box"
          />
        </div>
      </div>
    </div>

    <div class="sp-row s5-grid-2">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />峰谷平电量堆叠
        </div>
        <div class="sp-panel-bd sp-h-240">
          <div
            ref="stackDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />分路用电量排名（Top 10）
        </div>
        <div class="sp-panel-bd sp-h-240">
          <div
            ref="rankDom"
            class="sp-chart-box"
          />
        </div>
      </div>
    </div>

    <details class="sp-doc">
      <summary>⑤ 能耗管理查询分析 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <h4>1. 基础数据</h4>
        <table>
          <tr><th>指标</th><th>数据源</th><th>公式/说明</th></tr>
          <tr><td>分路日/月用电量</td><td>DL/T645 正向有功总电能 <code>00-01-00-00</code> 及结算日冻结</td><td class="sp-frm">ΔE = E(t₂) − E(t₁)，乘以 CT变比</td></tr>
          <tr><td>峰/平/谷电量</td><td>DL/T645 费率电能</td><td class="sp-frm">按当地费率时段将分钟级功率积分，或直接使用装置冻结费率电能</td></tr>
          <tr><td>单耗/单位面积能耗</td><td>用电量 + 建筑/工序产量或面积</td><td class="sp-frm">单耗 = E / 产量；单位面积能耗 = E / 面积 m²</td></tr>
          <tr><td>碳排放</td><td>用电量 × 排放因子</td><td class="sp-frm">CE = E × EF；EF 默认 0.5771 kgCO₂/kWh</td></tr>
          <tr><td>电费</td><td>费率电量 × 平台维护电价</td><td class="sp-frm">C = E尖P尖 + E峰P峰 + E平P平 + E谷P谷 + 基本电费(按需量)</td></tr>
        </table>
        <h4>2. 分析功能开发建议</h4>
        <p>时序库保存 5min~15min 电量增量；按分路/建筑/工序打标签；提供 REST 查询接口：/energy/daily、/energy/monthly、/energy/peakvalley。支持同比/环比计算；排名使用 ECharts 横向柱图。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.sp-kpi-row4 { grid-template-columns: repeat(4, 1fr); }
.s5-grid-1 { grid-template-columns: 38% 62%; }
.s5-grid-2 { grid-template-columns: 48% 52%; }
.sp-h-260 { min-height: 260px; height: 260px; }
.sp-h-240 { min-height: 240px; height: 240px; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
@media (max-width: 1280px) {
  .sp-kpi-row4 { grid-template-columns: repeat(2, 1fr); }
  .s5-grid-1, .s5-grid-2 { grid-template-columns: 1fr; }
}
</style>
