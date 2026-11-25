<script setup lang="ts">
/* ============================================================
   S9 变压器历史数据查询 — 设计稿 09 屏(7日历史曲线 + 履历 + 明细表)
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S9_DETAIL_ROWS, S9_EVENT_ROWS, S9_HIST } from '../sp-design-data'

defineOptions({ name: 'SpScreen9' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}

const { domRef } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9fc3f0', fontSize: 11 }, top: 2 },
  grid: { left: 48, right: 52, top: 32, bottom: 26 },
  xAxis: { ...AX, type: 'category', data: S9_HIST.days },
  yAxis: [
    { type: 'value', name: '℃', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
    { type: 'value', name: 'kPa', min: 80, max: 160, nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: { show: false } }
  ],
  series: [
    { name: '油温日最大', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, itemStyle: { color: '#ff8b3d' }, data: S9_HIST.oilTMax },
    { name: '油温日平均', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#ffc53d' }, data: S9_HIST.oilTAvg },
    { name: '油温日最小', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: 'rgba(255,197,61,.4)' }, data: S9_HIST.oilTMin },
    {
      name: '压力日最大', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'none', itemStyle: { color: '#7a5cff' },
      markLine: { silent: true, symbol: 'none', lineStyle: { type: 'dashed', color: '#ff4d5e' }, label: { color: '#ff4d5e', formatter: '保护150kPa' }, data: [{ yAxis: 150 }] },
      data: S9_HIST.pMax
    },
    { name: '压力日最小', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'none', itemStyle: { color: 'rgba(122,92,255,.4)' }, data: S9_HIST.pMin }
  ]
}))
</script>

<template>
  <section
    id="sp-s9"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">09</span>
      <h2>变压器历史数据查询</h2>
      <span class="sp-tip">查询油温、油位、压力、告警状态、负载率等历史数据；支持曲线、表格、事件三种模式；可导出报告</span>
    </div>

    <div class="sp-toolbar">
      <label>变压器</label>
      <select class="sp-sel">
        <option>1# 变压器</option>
        <option>2# 变压器</option>
      </select>
      <label>查询项</label>
      <select class="sp-sel">
        <option value="oilT">油顶温度</option>
        <option value="oilP">油箱压力</option>
        <option value="oilL">油位状态</option>
        <option value="load">负载率</option>
        <option value="alarm">告警状态字</option>
      </select>
      <label>开始</label>
      <input
        type="datetime-local"
        class="sp-sel"
        value="2026-08-23T00:00"
      >
      <label>结束</label>
      <input
        type="datetime-local"
        class="sp-sel"
        value="2026-08-30T15:00"
      >
      <button class="sp-btn">查询</button>
      <button class="sp-btn ghost">导出曲线</button>
      <button class="sp-btn ghost">导出告警履历</button>
    </div>

    <div class="sp-row s9-grid">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />7 日历史曲线
        </div>
        <div class="sp-panel-bd sp-h-300">
          <div
            ref="domRef"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />告警/事件履历
        </div>
        <div class="sp-panel-bd sp-h-300 s9-scroll">
          <table class="sp-tb">
            <thead>
              <tr><th>时间</th><th>事件</th><th class="num">数值</th></tr>
            </thead>
            <tbody>
              <tr
                v-for="e in S9_EVENT_ROWS"
                :key="e.time"
              >
                <td>{{ e.time }}</td>
                <td><span
                  class="sp-tag"
                  :class="e.tag"
                >{{ e.event }}</span></td>
                <td class="num">{{ e.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />历史数据明细表（示例：油顶温度）
      </div>
      <div class="sp-panel-bd s9-scroll">
        <table class="sp-tb">
          <thead>
            <tr>
              <th>时间</th><th class="num">油顶温度(℃)</th><th class="num">油箱压力(kPa)</th>
              <th>油位</th><th>油温报警</th><th>压力报警</th><th>状态字</th><th>备注</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in S9_DETAIL_ROWS"
              :key="r.time"
            >
              <td>{{ r.time }}</td>
              <td class="num">{{ r.oilT }}</td>
              <td class="num">{{ r.oilP }}</td>
              <td><span
                class="sp-tag"
                :class="r.oilLevel"
              >{{ r.oilLevelText }}</span></td>
              <td><span
                class="sp-tag"
                :class="r.tAlarm"
              >{{ r.tAlarmText }}</span></td>
              <td><span
                class="sp-tag"
                :class="r.pAlarm"
              >{{ r.pAlarmText }}</span></td>
              <td>{{ r.word }}</td>
              <td>{{ r.remark }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <details class="sp-doc">
      <summary>⑨ 变压器历史查询 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <h4>1. 历史数据存储策略</h4>
        <table>
          <tr><th>数据类型</th><th>采集周期</th><th>存储方式</th><th>查询建议</th></tr>
          <tr><td>油温、压力</td><td>60s</td><td>时序数据库</td><td>7 日曲线、极值、平均值</td></tr>
          <tr><td>油位状态、告警状态字</td><td>变位即时 + 60s 快照</td><td>事件表 + 状态快照</td><td>状态持续时长、越限次数</td></tr>
          <tr><td>变压器负载率</td><td>15s</td><td>时序数据库</td><td>与油温联合分析</td></tr>
        </table>
        <h4>2. 关键公式</h4>
        <table>
          <tr><th>指标</th><th>公式</th><th>说明</th></tr>
          <tr><td>7 日最高油温</td><td class="sp-frm">Tmax = max{T(t) | t∈[t₀−7d, t₀]}</td><td>从时序库聚合</td></tr>
          <tr><td>越限持续时长</td><td class="sp-frm">Δt = Σ(t退出 − t进入)</td><td>基于告警状态字 0→1/1→0 事件</td></tr>
          <tr><td>油温-负载关联</td><td class="sp-frm">绘制 T油温(t) 与 β(t) 双轴曲线</td><td>用于判断变压器过载或散热异常</td></tr>
        </table>
        <p><b>数据导出：</b>曲线导出为 PNG/PDF；表格导出为 Excel。历史查询支持任意时间范围，默认最近 7 日；最小粒度 1 分钟；可下钻到 15s 原始采样。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.s9-grid { grid-template-columns: 70% 30%; }
.sp-h-300 { min-height: 300px; height: 300px; }
.s9-scroll { max-height: 300px; overflow: auto; }
</style>
