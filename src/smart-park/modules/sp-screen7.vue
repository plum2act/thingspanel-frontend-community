<script setup lang="ts">
/* ============================================================
   S7 停电主动感知 — 设计稿 07 屏(拓扑定位 SVG + 7日停电曲线 + 明细表)
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S7_CURVE, S7_KPIS, S7_OUTAGE_ROWS } from '../sp-design-data'

defineOptions({ name: 'SpScreen7' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}
const barGrad = (c1: string, c2: string) => ({
  type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }]
})

const { domRef } = useEcharts(() => ({
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#9fc3f0', fontSize: 11 }, top: 2 },
  grid: { left: 56, right: 56, top: 32, bottom: 26 },
  xAxis: { ...AX, type: 'category', data: S7_CURVE.days },
  yAxis: [
    { type: 'value', name: '损失电量kWh', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
    { type: 'value', name: '次数', minInterval: 1, nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: { show: false } }
  ],
  series: [
    { name: '损失电量', type: 'bar', barWidth: 20, itemStyle: { color: barGrad('#ff4d5e', 'rgba(255,77,94,.15)'), borderRadius: [3, 3, 0, 0] }, data: S7_CURVE.loss },
    { name: '停电次数', type: 'line', yAxisIndex: 1, smooth: true, symbol: 'circle', symbolSize: 6, itemStyle: { color: '#ffc53d' }, lineStyle: { width: 2 }, data: S7_CURVE.counts }
  ]
}))
</script>

<template>
  <section
    id="sp-s7"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">07</span>
      <h2>停电主动感知</h2>
      <span class="sp-tip">利用面板式电流模块超级电容后备电源（≥30s）与载波/485 通信，在交流失电时主动上送停电事件；结合拓扑识别定位停电范围与恢复状态</span>
    </div>

    <div class="sp-toolbar">
      <label>停电类型</label>
      <select class="sp-sel">
        <option>全部</option>
        <option>计划停电</option>
        <option>故障停电</option>
        <option>瞬间闪断</option>
      </select>
      <label>时间</label>
      <input
        type="date"
        class="sp-sel"
        value="2026-08-30"
      >
      <button class="sp-btn">查询停电事件</button>
      <button class="sp-btn ghost">拓扑定位</button>
      <button class="sp-btn ghost">停电影响统计</button>
      <span class="sp-tip-r">后备电源：超级电容；失电后持续通信 ≥30s 上传事件</span>
    </div>

    <div class="sp-row sp-kpi-row4">
      <div
        v-for="k in S7_KPIS"
        :key="k.name"
        class="sp-kpi"
        :class="{ warn: k.warn }"
      >
        <div class="k-name">{{ k.name }}</div>
        <div class="k-val">{{ k.value }}<span
          v-if="k.unit"
          class="u"
        >{{ k.unit }}</span></div>
        <div
          v-if="k.sub"
          class="k-sub"
        >{{ k.sub }}</div>
        <div class="sp-src">
          <b>源</b> 面板式电流模块电压消失 + 停复电事件上送
          <span
            v-if="k.warn"
            class="sp-fx"
          >ΔE = E复电 − E停电（若未恢复则按功率曲线外推）</span>
        </div>
      </div>
    </div>

    <div class="sp-row s7-grid">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />停电拓扑定位（低压拓扑识别）
        </div>
        <div class="sp-panel-bd sp-h-280">
          <svg
            viewBox="0 0 400 250"
            class="sp-chart-box"
          >
            <text
              x="200"
              y="20"
              text-anchor="middle"
              fill="#9fc3f0"
              font-size="12"
            >拓扑路径：变压器 → F3 充电桩出线开关 → 充电桩 #1~#4</text>
            <line
              x1="50"
              y1="60"
              x2="350"
              y2="60"
              stroke="#ff8b3d"
              stroke-width="4"
            />
            <g transform="translate(80,60)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke="#2ee6a6"
                stroke-width="2"
              />
              <rect
                x="-4"
                y="-4"
                width="8"
                height="8"
                fill="#2ee6a6"
              />
              <text
                x="-20"
                y="60"
                fill="#e8f4ff"
                font-size="10"
              >F1 综合楼</text>
            </g>
            <g transform="translate(160,60)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke="#2ee6a6"
                stroke-width="2"
              />
              <rect
                x="-4"
                y="-4"
                width="8"
                height="8"
                fill="#2ee6a6"
              />
              <text
                x="-16"
                y="60"
                fill="#e8f4ff"
                font-size="10"
              >F2 车间</text>
            </g>
            <g transform="translate(240,60)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke="#ff4d5e"
                stroke-width="2"
              />
              <rect
                x="-4"
                y="-4"
                width="8"
                height="8"
                fill="#ff4d5e"
              />
              <text
                x="-20"
                y="60"
                fill="#ff4d5e"
                font-size="10"
              >F3 充电桩</text>
            </g>
            <g transform="translate(320,60)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke="#2ee6a6"
                stroke-width="2"
              />
              <rect
                x="-4"
                y="-4"
                width="8"
                height="8"
                fill="#2ee6a6"
              />
              <text
                x="-16"
                y="60"
                fill="#e8f4ff"
                font-size="10"
              >F4 空调</text>
            </g>
            <g transform="translate(240,100)">
              <line
                x1="0"
                y1="0"
                x2="-60"
                y2="50"
                stroke="#ff4d5e"
                stroke-width="1.5"
              />
              <line
                x1="0"
                y1="0"
                x2="-20"
                y2="50"
                stroke="#ff4d5e"
                stroke-width="1.5"
              />
              <line
                x1="0"
                y1="0"
                x2="20"
                y2="50"
                stroke="#ff4d5e"
                stroke-width="1.5"
              />
              <line
                x1="0"
                y1="0"
                x2="60"
                y2="50"
                stroke="#ff4d5e"
                stroke-width="1.5"
              />
              <rect
                x="-70"
                y="50"
                width="140"
                height="70"
                rx="6"
                fill="rgba(255,77,94,.12)"
                stroke="#ff4d5e"
                stroke-width="1"
              />
              <text
                x="0"
                y="75"
                text-anchor="middle"
                fill="#ff4d5e"
                font-size="12"
                font-weight="600"
              >停电影响区</text>
              <text
                x="0"
                y="95"
                text-anchor="middle"
                fill="#ff4d5e"
                font-size="10"
              >充电桩 #1 ~ #4</text>
              <text
                x="0"
                y="112"
                text-anchor="middle"
                fill="#ffce7a"
                font-size="10"
              >影响负荷 86.4kWh/h</text>
            </g>
          </svg>
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />近 7 日停电事件曲线
        </div>
        <div class="sp-panel-bd sp-h-280">
          <div
            ref="domRef"
            class="sp-chart-box"
          />
        </div>
      </div>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />停电事件明细表
      </div>
      <div class="sp-panel-bd s7-scroll">
        <table class="sp-tb">
          <thead>
            <tr>
              <th>开始时间</th><th>结束时间</th><th>分路</th><th>类型</th>
              <th class="num">停电时长</th><th class="num">损失电量(kWh)</th><th>受影响下级</th><th>状态</th><th>事件来源</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in S7_OUTAGE_ROWS"
              :key="r.start"
            >
              <td>{{ r.start }}</td>
              <td>{{ r.end }}</td>
              <td>{{ r.feeder }}</td>
              <td>{{ r.type }}</td>
              <td class="num">{{ r.duration }}</td>
              <td class="num">{{ r.loss }}</td>
              <td>{{ r.affected }}</td>
              <td><span
                class="sp-tag"
                :class="r.status"
              >{{ r.statusText }}</span></td>
              <td class="s7-src">{{ r.source }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <details class="sp-doc">
      <summary>⑦ 停电主动感知 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <table>
          <tr><th>功能</th><th>数据源</th><th>公式/逻辑</th></tr>
          <tr><td>停电事件</td><td>面板式电流模块：三相电压低于失电阈值（如 20%Un）且持续 2s；主动上送事件</td><td class="sp-frm">Uabc &lt; 20%Un → 标记停电；复电后电压恢复且持续 2s → 标记恢复</td></tr>
          <tr><td>停电时长</td><td>停复电事件时间戳</td><td class="sp-frm">T停电 = t复电 − t停电</td></tr>
          <tr><td>损失电量估算</td><td>停电前 15min 平均功率 / 停电期间功率外推</td><td class="sp-frm">ΔE = P_avg × T停电；若已恢复取 E复电 − E停电</td></tr>
          <tr><td>停电范围定位</td><td>低压拓扑识别结果 + 各模块失电状态</td><td class="sp-frm">以失电节点为根，在拓扑树中向下遍历到所有叶节点</td></tr>
        </table>
        <p><b>通信保障：</b>装置内置超级电容，交流失电后可维持 ≥30s 供电，确保停电事件经 RS-485 或载波及时上送。平台收到事件后立即写入时序库，并在拓扑图上以红色高亮停电路径和影响区域。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.sp-kpi-row4 { grid-template-columns: repeat(4, 1fr); }
.s7-grid { grid-template-columns: 42% 58%; }
.sp-h-280 { min-height: 280px; height: 280px; }
.s7-scroll { max-height: 320px; overflow: auto; }
.s7-src { font-size: 11px; color: #6f93c6; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
@media (max-width: 1280px) {
  .sp-kpi-row4 { grid-template-columns: repeat(2, 1fr); }
  .s7-grid { grid-template-columns: 1fr; }
}
</style>
