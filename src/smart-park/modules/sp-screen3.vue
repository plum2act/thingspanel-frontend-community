<script setup lang="ts">
/* ============================================================
   S3 各低压出线分路电能量计量 — 设计稿 03 屏
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S3_CHART, S3_ENERGY_ROWS } from '../sp-design-data'

defineOptions({ name: 'SpScreen3' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}
const barGrad = (c1: string, c2: string) => ({
  type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }]
})

/* 分路累计电量柱图(正向/反向) */
const { domRef: barDom } = useEcharts(() => ({
  grid: { left: 60, right: 20, top: 20, bottom: 24 },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  xAxis: { type: 'category', data: S3_CHART.feeders, axisLine: AX.axisLine, axisLabel: { ...AX.axisLabel, rotate: 15 } },
  yAxis: [{ type: 'value', name: 'kWh', nameTextStyle: { color: '#9fc3f0' }, splitLine: AX.splitLine, axisLabel: AX.axisLabel }],
  legend: { top: 0, textStyle: { color: '#9fc3f0', fontSize: 11 } },
  series: [
    { name: '正向有功', type: 'bar', barWidth: 16, data: S3_CHART.forward, itemStyle: { color: barGrad('#2a8af0', '#0a3b8f') } },
    { name: '反向有功', type: 'bar', barWidth: 16, data: S3_CHART.reverse, itemStyle: { color: barGrad('#ff8b3d', '#8a4500') } }
  ]
}))

/* 电量构成玫瑰图 */
const { domRef: pieDom } = useEcharts(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0, textStyle: { color: '#9fc3f0', fontSize: 11 }, itemWidth: 10, itemHeight: 10 },
  series: [{
    type: 'pie', radius: ['35%', '58%'], center: ['50%', '45%'], roseType: 'radius',
    label: { color: '#9fc3f0', fontSize: 11, formatter: '{b}\n{d}%' },
    data: S3_CHART.compose.map(d => ({ name: d.name, value: d.value, itemStyle: { color: d.color } }))
  }]
}))

const fmt = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
</script>

<template>
  <section
    id="sp-s3"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">03</span>
      <h2>各低压出线分路电能量计量</h2>
      <span class="sp-tip">DL/T645 标准电能表协议：组合有功、正向有功、反向有功、四象限无功、分相电能、费率电能；支持实时/日/月/年查询</span>
    </div>

    <div class="sp-toolbar">
      <label>时间维度</label>
      <select class="sp-sel">
        <option>实时（当前电能）</option>
        <option>今日</option>
        <option>本月累计</option>
        <option>上月</option>
        <option>本年累计</option>
      </select>
      <label>数据项</label>
      <select class="sp-sel">
        <option>正向有功总电能</option>
        <option>组合有功总电能</option>
        <option>反向有功总电能</option>
        <option>无功总电能</option>
        <option>分相电能</option>
      </select>
      <button class="sp-btn">查询</button>
      <button class="sp-btn ghost">导出 Excel</button>
      <span class="sp-tip-r">费率：尖/峰/平/谷；一次值 = 二次值 × CT变比</span>
    </div>

    <div class="sp-row s3-grid-top">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />分路累计电量柱图
        </div>
        <div class="sp-panel-bd sp-h-270">
          <div
            ref="barDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />电量构成
        </div>
        <div class="sp-panel-bd sp-h-270">
          <div
            ref="pieDom"
            class="sp-chart-box"
          />
        </div>
      </div>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />分路电能明细表
        <span class="sp-rt">查询示例：本月正向有功总电能（kWh）</span>
      </div>
      <div class="sp-panel-bd s3-table-box">
        <table class="sp-tb">
          <thead>
            <tr>
              <th>分路名称</th>
              <th class="num">组合有功总</th>
              <th class="num">正向有功总</th>
              <th class="num">反向有功总</th>
              <th class="num">组合无功总</th>
              <th class="num">尖</th>
              <th class="num">峰</th>
              <th class="num">平</th>
              <th class="num">谷</th>
              <th>数据来源</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in S3_ENERGY_ROWS"
              :key="r.name"
            >
              <td>{{ r.name }}</td>
              <td class="num">{{ fmt(r.combined) }}</td>
              <td class="num">{{ fmt(r.forward) }}</td>
              <td class="num">{{ fmt(r.reverse) }}</td>
              <td class="num">{{ fmt(r.reactive) }}</td>
              <td class="num">{{ fmt(r.sharp) }}</td>
              <td class="num">{{ fmt(r.peak) }}</td>
              <td class="num">{{ fmt(r.flat) }}</td>
              <td class="num">{{ fmt(r.valley) }}</td>
              <td class="s3-src-cell">{{ r.source }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <details class="sp-doc">
      <summary>③ 分路电能量计量 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <h4>1. 电能数据读取点</h4>
        <table>
          <tr><th>电能类型</th><th>DL/T645 标识</th><th>单位/倍率</th></tr>
          <tr><td>组合有功总电能</td><td><code>00-00-00-00</code></td><td>XXXXXX.XX kWh（二次值×CT变比）</td></tr>
          <tr><td>正向有功总电能</td><td><code>00-01-00-00</code></td><td>XXXXXX.XX kWh</td></tr>
          <tr><td>反向有功总电能</td><td><code>00-02-00-00</code></td><td>XXXXXX.XX kWh</td></tr>
          <tr><td>组合无功总电能</td><td><code>00-03-00-00</code></td><td>XXXXXX.XX kvarh</td></tr>
          <tr><td>A/B/C 相正向有功电能</td><td><code>00-15-00-00</code>~<code>00-1C-00-00</code></td><td>XXXXXX.XX kWh</td></tr>
          <tr><td>分相电能（正向/反向/无功）</td><td><code>00-15-00-01</code>~<code>00-44-00-0C</code></td><td>结算日冻结支持 12 个月/日</td></tr>
        </table>
        <p><b>历史查询实现：</b>DL/T645 支持"上 1 结算日"至"上 12 结算日"冻结数据，但冻结日期通常固定为每月 1 日。平台端按 5min~15min 周期主动召测当前电能并建立时序库，支持任意时间段日/月/年统计。</p>
        <h4>2. 关键公式</h4>
        <table>
          <tr><th>指标</th><th>公式</th><th>备注</th></tr>
          <tr><td>一次侧电量</td><td class="sp-frm">E一次 = E二次 × CT变比</td><td>CT变比 <code>04-00-03-06</code></td></tr>
          <tr><td>分路日用电量</td><td class="sp-frm">ΔE日 = E今日24:00 − E昨日24:00</td><td>以平台记录的日冻结值相减</td></tr>
          <tr><td>分路月用电量</td><td class="sp-frm">ΔE月 = E月末 − E月初</td><td>可用 645 上1结算日电能</td></tr>
          <tr><td>电费估算</td><td class="sp-frm">C = Σ(E尖×P尖 + E峰×P峰 + E平×P平 + E谷×P谷)</td><td>电价在平台维护</td></tr>
        </table>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.s3-grid-top { grid-template-columns: 58% 42%; }
.s3-table-box { overflow: auto; }
.s3-src-cell { font-size: 11px; color: #6f93c6; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
.sp-h-270 { min-height: 270px; height: 270px; }
@media (max-width: 1280px) {
  .s3-grid-top { grid-template-columns: 1fr; }
}
</style>
