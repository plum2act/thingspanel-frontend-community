<script setup lang="ts">
/* ============================================================
   S4 变压器需量查询 — 设计稿 04 屏(KPI×5 + 24h需量曲线 + 明细表)
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S4_CURVE, S4_DETAIL_ROWS, S4_KPIS } from '../sp-design-data'

defineOptions({ name: 'SpScreen4' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}

const { domRef } = useEcharts(() => ({
  grid: { left: 52, right: 20, top: 26, bottom: 24 },
  tooltip: { trigger: 'axis' },
  legend: { top: 0, textStyle: { color: '#9fc3f0', fontSize: 11 } },
  xAxis: { type: 'category', data: S4_CURVE.hours, axisLine: AX.axisLine, axisLabel: AX.axisLabel },
  yAxis: [{ type: 'value', name: 'kW/kvar/kVA', nameTextStyle: { color: '#9fc3f0', fontSize: 10 }, splitLine: AX.splitLine, axisLabel: AX.axisLabel }],
  series: [
    { name: '有功需量', type: 'line', smooth: true, symbol: 'none', data: S4_CURVE.pDemand, itemStyle: { color: '#00d4ff' }, lineStyle: { width: 2 } },
    { name: '无功需量', type: 'line', smooth: true, symbol: 'none', data: S4_CURVE.qDemand, itemStyle: { color: '#a97fff' }, lineStyle: { width: 2 } },
    { name: '视在需量', type: 'line', smooth: true, symbol: 'none', data: S4_CURVE.sDemand, itemStyle: { color: '#ffc53d' }, lineStyle: { width: 2 } }
  ]
}))
</script>

<template>
  <section
    id="sp-s4"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">04</span>
      <h2>变压器需量查询</h2>
      <span class="sp-tip">面板式电流模块安装于变压器总开关时可采集三相功率并计算 15min 滑差需量；也可召测 DL/T645 当前有功/无功/视在需量</span>
    </div>

    <div class="sp-toolbar">
      <label>变压器</label>
      <select class="sp-sel">
        <option>1# 变压器 630kVA</option>
        <option>2# 变压器 800kVA</option>
      </select>
      <label>日期</label>
      <input
        type="date"
        class="sp-sel"
        value="2026-08-30"
      >
      <label>滑差窗口</label>
      <select class="sp-sel">
        <option>15 分钟（标准）</option>
        <option>30 分钟</option>
        <option>60 分钟</option>
      </select>
      <button class="sp-btn">查询需量</button>
      <button class="sp-btn ghost">生成需量报表</button>
      <span class="sp-tip-r">需量上限建议设为变压器额定容量的 70%（黄色预警）/ 85%（红色预警）</span>
    </div>

    <div class="sp-row sp-kpi-row5">
      <div
        v-for="k in S4_KPIS"
        :key="k.name"
        class="sp-kpi"
        :class="{ warn: k.warn }"
      >
        <div class="k-name">{{ k.name }}</div>
        <div class="k-val">{{ k.value }}<span class="u">{{ k.unit }}</span></div>
        <div
          v-if="k.sub"
          class="k-sub"
        >{{ k.sub }}</div>
        <div class="sp-src">
          <b>源</b> Modbus <code>1030</code> 15min 滑差 / 645 <code>02-80-00-04</code>
        </div>
      </div>
    </div>

    <div class="sp-row s4-grid">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />24h 需量曲线（有功/无功/视在）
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
          <span class="sp-bar" />需量明细表
        </div>
        <div class="sp-panel-bd sp-h-300 s4-table">
          <table class="sp-tb">
            <thead>
              <tr>
                <th>时段</th>
                <th class="num">P(kW)</th>
                <th class="num">Q(kvar)</th>
                <th class="num">S(kVA)</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="r in S4_DETAIL_ROWS"
                :key="r.window"
              >
                <td>{{ r.window }}</td>
                <td class="num">{{ r.p }}</td>
                <td class="num">{{ r.q }}</td>
                <td class="num">{{ r.s }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <details class="sp-doc">
      <summary>④ 变压器需量查询 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <table>
          <tr><th>指标</th><th>数据源</th><th>计算公式</th></tr>
          <tr><td>15min 滑差有功需量</td><td>Modbus <code>1024~1028</code>（A/B/C 相有功 kW）</td><td class="sp-frm">P_d(i) = (1/900s) · Σ P(t) × CT变比；日最大需量 = max(P_d)</td></tr>
          <tr><td>当前有功/无功/视在需量</td><td>DL/T645 <code>02-80-00-04</code>~<code>06</code></td><td class="sp-frm">装置内部按约定积分周期计算；平台乘以 CT变比</td></tr>
          <tr><td>需量利用率</td><td>需量 / 变压器额定容量</td><td class="sp-frm">η = S_max / S_N × 100%</td></tr>
          <tr><td>需量预警</td><td>需量定值（平台维护）</td><td class="sp-frm">S_d ≥ 70% S_N 黄色预警；≥85% S_N 红色预警</td></tr>
        </table>
        <p><b>历史查询：</b>平台每隔 15min 记录一次当前需量（窗口结束值）存入时序库，支持按日/月/年生成最大需量及发生时间报表。建议同时记录 DL/T645 "上 1 结算日最大需量及发生时间"（<code>01-01-00-00</code> 等）作为校核。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.sp-kpi-row5 { grid-template-columns: repeat(5, 1fr); }
.s4-grid { grid-template-columns: 68% 32%; }
.s4-table { overflow: auto; }
.sp-h-300 { min-height: 300px; height: 300px; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
@media (max-width: 1280px) {
  .sp-kpi-row5 { grid-template-columns: repeat(2, 1fr); }
  .s4-grid { grid-template-columns: 1fr; }
}
</style>
