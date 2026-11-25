<script setup lang="ts">
/* ============================================================
   S8 变压器运行状态监测 — 设计稿 08 屏(双仪表盘 + 参数表 + 三量曲线)
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S8_KPIS, S8_PARAM_ROWS, S8_TREND } from '../sp-design-data'

defineOptions({ name: 'SpScreen8' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}

/* 油温仪表盘(-40~200℃,报警85/保护95) */
const { domRef: oilDom } = useEcharts(() => ({
  series: [{
    type: 'gauge', min: -40, max: 200, startAngle: 210, endAngle: -30, radius: '92%',
    axisLine: { lineStyle: { width: 14, color: [[0.42, '#1c4a9e'], [0.58, '#2ee6a6'], [0.68, '#ffc53d'], [0.75, '#ff8b3d'], [1, '#ff4d5e']] } },
    pointer: { itemStyle: { color: '#e8f4ff' }, length: '60%', width: 4 },
    axisTick: { distance: -14, length: 4, lineStyle: { color: '#0a1a35' } },
    splitLine: { distance: -16, length: 8, lineStyle: { color: '#0a1a35', width: 2 } },
    axisLabel: { color: '#9fc3f0', fontSize: 10, distance: 16 },
    detail: { valueAnimation: true, color: '#00d4ff', fontSize: 30, offsetCenter: [0, '62%'], formatter: '{value} ℃' },
    data: [{ value: 62.4, name: '油顶温度' }],
    title: { color: '#9fc3f0', fontSize: 12, offsetCenter: [0, '84%'] }
  }]
}))

/* 压力仪表盘(71~181kPa,报警130/保护150) */
const { domRef: prDom } = useEcharts(() => ({
  series: [{
    type: 'gauge', min: 71, max: 181, startAngle: 210, endAngle: -30, radius: '92%',
    axisLine: { lineStyle: { width: 14, color: [[0.34, '#1c4a9e'], [0.54, '#2ee6a6'], [0.68, '#ffc53d'], [0.83, '#ff8b3d'], [1, '#ff4d5e']] } },
    pointer: { itemStyle: { color: '#e8f4ff' }, length: '60%', width: 4 },
    axisTick: { distance: -14, length: 4, lineStyle: { color: '#0a1a35' } },
    splitLine: { distance: -16, length: 8, lineStyle: { color: '#0a1a35', width: 2 } },
    axisLabel: { color: '#9fc3f0', fontSize: 10, distance: 16 },
    detail: { valueAnimation: true, color: '#00d4ff', fontSize: 30, offsetCenter: [0, '62%'], formatter: '{value} kPa' },
    data: [{ value: 98.2, name: '油箱压力' }],
    title: { color: '#9fc3f0', fontSize: 12, offsetCenter: [0, '84%'] }
  }]
}))

/* 油温/压力/负载率实时曲线(压力独立Y轴,报警85℃ markLine) */
const { domRef: trendDom } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9fc3f0', fontSize: 11 }, top: 2 },
  grid: { left: 48, right: 52, top: 32, bottom: 26 },
  xAxis: { ...AX, type: 'category', data: S8_TREND.times },
  yAxis: [
    { type: 'value', name: '℃ / %', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
    { type: 'value', name: 'kPa', min: 80, max: 140, nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: { show: false } }
  ],
  series: [
    {
      name: '油顶温度(℃)', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#ffc53d' },
      markLine: { silent: true, symbol: 'none', lineStyle: { type: 'dashed', color: '#ff8b3d' }, label: { color: '#ff8b3d', formatter: '报警85℃' }, data: [{ yAxis: 85 }] },
      data: S8_TREND.oilTemp
    },
    { name: '油箱压力(kPa)', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'none', itemStyle: { color: '#7a5cff' }, data: S8_TREND.pressure },
    { name: '变压器负载率(%)', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#00d4ff' }, lineStyle: { width: 2 }, data: S8_TREND.loadRate }
  ]
}))
</script>

<template>
  <section
    id="sp-s8"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">08</span>
      <h2>变压器运行状态监测</h2>
      <span class="sp-tip">油浸变压器状态监测装置：油位低越限告警、油温测量、压力释放/告警、开关量采集/输出；实时掌握变压器本体运行状态</span>
    </div>

    <div class="sp-toolbar">
      <label>变压器</label>
      <select class="sp-sel">
        <option>1# 变压器 S11-630kVA</option>
        <option>2# 变压器 S13-800kVA</option>
      </select>
      <label>刷新</label>
      <select class="sp-sel">
        <option>15s</option>
        <option>30s</option>
        <option>60s</option>
      </select>
      <button class="sp-btn">召测实时数据</button>
      <button class="sp-btn ghost">设置保护定值</button>
      <span class="sp-tip-r">油温/压力/油位状态：Modbus 0~5 / 200~206；DL/T645 B0-8B-01~05</span>
    </div>

    <div class="sp-row sp-kpi-row4">
      <div
        v-for="k in S8_KPIS"
        :key="k.name"
        class="sp-kpi"
      >
        <div class="k-name">{{ k.name }}</div>
        <div
          v-if="'value' in k"
          class="k-val"
        >{{ k.value }}<span
          v-if="'unit' in k"
          class="u"
        >{{ k.unit }}</span></div>
        <div
          v-else
          class="k-val s8-text-kpi"
        >{{ k.text }}</div>
        <div class="k-sub">{{ k.sub }}</div>
        <div class="sp-src"><b>源</b> Modbus <code>0~5 / 200~206</code>；645 <code>B0-8B-01~05</code></div>
      </div>
    </div>

    <div class="sp-row s8-grid">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />油温仪表盘
        </div>
        <div class="sp-panel-bd sp-h-260">
          <div
            ref="oilDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />油箱压力仪表盘
        </div>
        <div class="sp-panel-bd sp-h-260">
          <div
            ref="prDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />实时运行参数
        </div>
        <div class="sp-panel-bd sp-h-260 s8-scroll">
          <table class="sp-tb">
            <thead>
              <tr><th>参数</th><th>数值</th><th>来源</th></tr>
            </thead>
            <tbody>
              <tr
                v-for="p in S8_PARAM_ROWS"
                :key="p.name"
              >
                <td>{{ p.name }}</td>
                <td>
                  <span
                    v-if="'tag' in p"
                    class="sp-tag"
                    :class="p.tag"
                  >{{ p.tagText }}</span>
                  <span
                    v-else
                    class="num"
                  >{{ p.value }}</span>
                </td>
                <td class="s8-src">{{ p.source }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />实时曲线：油温 / 压力 / 变压器负载率（合并）
      </div>
      <div class="sp-panel-bd sp-h-280">
        <div
          ref="trendDom"
          class="sp-chart-box"
        />
      </div>
    </div>

    <details class="sp-doc">
      <summary>⑧ 变压器运行状态监测 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <h4>1. 监测装置寄存器/数据标识</h4>
        <table>
          <tr><th>监测量</th><th>Modbus 实时寄存器</th><th>Modbus 状态寄存器</th><th>DL/T645 数据标识</th><th>换算</th></tr>
          <tr><td>油箱压力</td><td><code>0~1</code>（S32）</td><td><code>202</code>（BIT0=压力保护）</td><td><code>B0-8B-01</code></td><td class="sp-frm">P(kPa) = raw / 1000</td></tr>
          <tr><td>油顶温度</td><td><code>2~3</code>（S32）</td><td><code>201</code>（BIT0=油温保护）</td><td><code>B0-8B-02</code></td><td class="sp-frm">T(℃) = raw / 10</td></tr>
          <tr><td>油位状态</td><td><code>4~5</code>（S32）</td><td><code>200</code>（BIT0=油位低）</td><td><code>B0-8B-03</code></td><td class="sp-frm">0=正常；1=油位低</td></tr>
          <tr><td>告警状态字</td><td>—</td><td>—</td><td><code>B0-8B-04</code></td><td class="sp-frm">BIT0 油位低；BIT1 油温；BIT2 压力</td></tr>
          <tr><td>开关量输入 1~4</td><td>—</td><td><code>203~206</code></td><td><code>B0-8B-05</code> 开关量状态字</td><td class="sp-frm">0=断开；1=闭合</td></tr>
        </table>
        <h4>2. 保护/报警定值寄存器（可读写）</h4>
        <table>
          <tr><th>定值</th><th>Modbus 地址</th><th>数据格式</th><th>默认/示例</th></tr>
          <tr><td>油顶温度保护值</td><td><code>100</code></td><td>U16 ℃</td><td>95℃</td></tr>
          <tr><td>油顶温度报警值</td><td><code>106</code></td><td>U16 ℃</td><td>85℃</td></tr>
          <tr><td>压力保护值</td><td><code>102</code></td><td>U16 kPa</td><td>150kPa</td></tr>
          <tr><td>压力报警值</td><td><code>108</code></td><td>U16 kPa</td><td>130kPa</td></tr>
        </table>
        <p><b>界面颜色规则：</b>油温/压力正常绿色；达到报警值黄色；达到保护值红色。压力仪表量程 71~181kPa，油温量程 −40~200℃。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.sp-kpi-row4 { grid-template-columns: repeat(4, 1fr); }
.s8-grid { grid-template-columns: 34% 33% 33%; }
.sp-h-260 { min-height: 260px; height: 260px; }
.sp-h-280 { min-height: 280px; height: 280px; }
.s8-scroll { max-height: 260px; overflow: auto; }
.s8-text-kpi { font-size: 20px; }
.s8-src { font-size: 11px; color: #6f93c6; font-family: 'Consolas', monospace; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
@media (max-width: 1280px) {
  .sp-kpi-row4 { grid-template-columns: repeat(2, 1fr); }
  .s8-grid { grid-template-columns: 1fr; }
}
</style>
