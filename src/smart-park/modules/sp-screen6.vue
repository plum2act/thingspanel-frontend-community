<script setup lang="ts">
/* ============================================================
   S6 各低压出线分路电能量故障告警 — 设计稿 06 屏
   ============================================================ */
import { useEcharts } from '@/hooks/chart/use-echarts'
import { S6_PROTECTION_ROWS, S6_STATUS_CHART, S6_TYPE_CHART } from '../sp-design-data'

defineOptions({ name: 'SpScreen6' })

const AX = {
  axisLine: { lineStyle: { color: '#1c4a9e' } },
  axisLabel: { color: '#9fc3f0', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(28,74,158,.35)' } }
}
const barGrad = (c1: string, c2: string) => ({
  type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }]
})

/* 今日告警分布(按分路堆叠:紧急/重要/一般) */
const { domRef: statusDom } = useEcharts(() => ({
  tooltip: {},
  grid: { left: 40, right: 20, top: 26, bottom: 22 },
  xAxis: { ...AX, type: 'category', data: S6_STATUS_CHART.feeders },
  yAxis: { type: 'value', name: '条', nameTextStyle: { color: '#9fc3f0' }, axisLine: AX.axisLine, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
  series: [
    { name: '紧急', type: 'bar', stack: 'a', barWidth: 20, itemStyle: { color: '#ff4d5e' }, data: S6_STATUS_CHART.urgent },
    { name: '重要', type: 'bar', stack: 'a', itemStyle: { color: '#ff8b3d' }, data: S6_STATUS_CHART.important },
    { name: '一般', type: 'bar', stack: 'a', itemStyle: { color: '#ffc53d', borderRadius: [3, 3, 0, 0] }, data: S6_STATUS_CHART.general }
  ]
}))

/* 告警类型统计(横向柱) */
const { domRef: typeDom } = useEcharts(() => ({
  tooltip: {},
  grid: { left: 90, right: 34, top: 8, bottom: 24 },
  xAxis: { type: 'value', name: '条', nameTextStyle: { color: '#9fc3f0' }, axisLabel: AX.axisLabel, splitLine: AX.splitLine },
  yAxis: { ...AX, type: 'category', inverse: true, data: S6_TYPE_CHART.types },
  series: [{
    type: 'bar', barWidth: 12,
    label: { show: true, position: 'right', color: '#c9e2ff', fontSize: 10 },
    itemStyle: { color: barGrad('#ff8b3d', 'rgba(255,139,61,.1)'), borderRadius: [0, 3, 3, 0] },
    data: S6_TYPE_CHART.counts
  }]
}))

/* 示范告警列表(与设计稿一致;真实告警接入后替换) */
const alarms = [
  { time: '15:02:31', feeder: 'F5 照明', type: '过载长延时告警', act: '105.2%In', set: '100%In', mode: '告警', level: '异常', lt: 'o', state: '未确认', st: 'y', wave: '有', canConfirm: true },
  { time: '14:47:05', feeder: 'F3 充电桩', type: '停电/失电事件', act: '—', set: '—', mode: '事件', level: '停电', lt: 'r', state: '未确认', st: 'y', wave: '无', canConfirm: true },
  { time: '13:58:12', feeder: '2#变压器总进线', type: '三相电流不平衡', act: '32.1%', set: '30%', mode: '告警', level: '预警', lt: 'y', state: '已确认', st: 'g', wave: '有', canConfirm: false },
  { time: '11:26:44', feeder: 'F3 充电桩', type: '接地保护（剩余电流）', act: '216mA', set: '100mA', mode: '出口', level: '故障', lt: 'r', state: '已确认', st: 'g', wave: '有', canConfirm: false },
  { time: '09:15:33', feeder: 'F1 综合楼', type: '相序错', act: '负序', set: '—', mode: '告警', level: '异常', lt: 'o', state: '已确认', st: 'g', wave: '无', canConfirm: false }
]
</script>

<template>
  <section
    id="sp-s6"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">06</span>
      <h2>各低压出线分路电能量故障告警</h2>
      <span class="sp-tip">短路瞬时/短延时、过载长延时、重载、缺相、相序错、断零、接地、过压、低压、三相不平衡、过温；支持告警确认、推图、生成工单、录波召唤</span>
    </div>

    <div class="sp-toolbar">
      <label>告警级别</label>
      <select class="sp-sel">
        <option>全部</option>
        <option>紧急（故障跳闸）</option>
        <option>重要（保护告警）</option>
        <option>一般（预警）</option>
      </select>
      <label>告警类型</label>
      <select class="sp-sel">
        <option>全部</option>
        <option>短路</option>
        <option>过载</option>
        <option>三相不平衡</option>
        <option>过压/低压</option>
        <option>接地</option>
        <option>断零/缺相</option>
      </select>
      <label>时间</label>
      <input
        type="date"
        class="sp-sel"
        value="2026-08-30"
      >
      <button class="sp-btn">查询</button>
      <button class="sp-btn warn">告警确认</button>
      <button class="sp-btn ghost">生成工单</button>
      <button class="sp-btn ghost">故障录波召唤</button>
      <span class="sp-tip-r">动作判据来自 645 <code>04-CC-30-02</code> + Modbus 事件记录/故障录波</span>
    </div>

    <div class="sp-row s6-grid">
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />今日告警分布
        </div>
        <div class="sp-panel-bd sp-h-230">
          <div
            ref="statusDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />告警类型统计
        </div>
        <div class="sp-panel-bd sp-h-230">
          <div
            ref="typeDom"
            class="sp-chart-box"
          />
        </div>
      </div>
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />保护功能软压板状态（示例）
        </div>
        <div class="sp-panel-bd sp-h-230 s6-scroll">
          <table class="sp-tb">
            <thead>
              <tr>
                <th>保护类型</th>
                <th>投入状态</th>
                <th>动作方式</th>
                <th>定值</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="p in S6_PROTECTION_ROWS"
                :key="p.type"
              >
                <td>{{ p.type }}</td>
                <td><span
                  class="sp-tag"
                  :class="p.mode"
                >{{ p.modeText }}</span></td>
                <td>{{ p.action }}</td>
                <td class="num">{{ p.setting }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />实时 / 历史告警列表
        <span class="sp-rt">动作出口时间 ≤100ms（短路瞬时）；SOE 分辨率 ≤2ms</span>
      </div>
      <div class="sp-panel-bd s6-scroll">
        <table class="sp-tb">
          <thead>
            <tr>
              <th>时间</th><th>分路</th><th>告警类型</th><th class="num">动作值</th>
              <th class="num">定值</th><th>动作方式</th><th>级别</th><th>状态</th><th>录波</th><th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="a in alarms"
              :key="a.time"
            >
              <td>{{ a.time }}</td>
              <td>{{ a.feeder }}</td>
              <td>{{ a.type }}</td>
              <td class="num">{{ a.act }}</td>
              <td class="num">{{ a.set }}</td>
              <td>{{ a.mode }}</td>
              <td><span
                class="sp-tag"
                :class="a.lt"
              >{{ a.level }}</span></td>
              <td><span
                class="sp-tag"
                :class="a.st"
              >{{ a.state }}</span></td>
              <td><span
                class="sp-tag"
                :class="a.wave === '有' ? 'b' : 'gy'"
              >{{ a.wave }}</span></td>
              <td>
                <button
                  v-if="a.canConfirm"
                  class="sp-btn s6-btn"
                >确认</button>
                <button
                  v-else-if="a.wave === '有'"
                  class="sp-btn s6-btn"
                >录波</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <details class="sp-doc">
      <summary>⑥ 分路故障告警 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <h4>1. 告警来源（645 保护运行状态字 04-CC-30-02 BIT 判据）</h4>
        <table>
          <tr><th>告警类型</th><th>BIT</th><th>动作/显示判据</th></tr>
          <tr><td>短路瞬时/短延时</td><td>BIT0/BIT1</td><td class="sp-frm">Imax ≥ Iset；短延时还需 t ≥ Tset</td></tr>
          <tr><td>过载长延时</td><td>BIT2</td><td class="sp-frm">Iavg ≥ Iset（如 110%In）且 t ≥ Tset（如 12s）</td></tr>
          <tr><td>重载</td><td>BIT3</td><td class="sp-frm">Iavg ≥ 80%In 且 t ≥ Tset</td></tr>
          <tr><td>过压</td><td>BIT4</td><td class="sp-frm">U ≥ Uset（125%Un）且 t ≥ Tset</td></tr>
          <tr><td>低压</td><td>BIT5</td><td class="sp-frm">U ≤ Uset（75%Un）且 t ≥ Tset</td></tr>
          <tr><td>缺相</td><td>BIT6</td><td class="sp-frm">任一相 U&lt;20%Un 且同相 I&lt;10%In</td></tr>
          <tr><td>断零</td><td>BIT7</td><td class="sp-frm">UMAX &gt; UAVG+Uset 且 UMIN &gt; UAVG−Uset（UAVG&lt;230V 取 230V）</td></tr>
          <tr><td>I0 过流/接地</td><td>BIT8</td><td class="sp-frm">I0 ≥ Iset（30mA~2.5A）且 t ≥ Tset</td></tr>
          <tr><td>三相不平衡</td><td>BIT9</td><td class="sp-frm">β = (Imax−Imin)/Imax ×100% ≥ 定值（如 30%）</td></tr>
          <tr><td>过温（模块 TA/TB/TC）</td><td>Modbus <code>1101~1103</code></td><td class="sp-frm">T ≥ Tset</td></tr>
        </table>
        <p><b>事件记录召测：</b>装置本地保存保护事项、开关量变位事项、自检事项、操作事项各 ≥200 条（合计 ≥1000 条）。SOE 分辨率 ≤2ms。</p>
        <p><b>故障录波：</b>装置支持短路/过载等故障时录制不低于 10 个周波、采样率 ≥1.6kHz 的电流波形。平台通过 Modbus <code>52100</code> 遥控录波后读取录波数据文件，在告警详情页展示波形回放。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.s6-grid { grid-template-columns: 32% 38% 30%; }
.s6-scroll { max-height: 230px; overflow: auto; }
.sp-h-230 { min-height: 230px; height: 230px; }
.s6-btn { padding: 2px 8px; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
.sp-tip-r code {
  background: #061634; border: 1px solid #123c74; color: #7fd8ff;
  border-radius: 3px; padding: 0 4px; font-family: 'Consolas', monospace; font-size: 10px;
}
@media (max-width: 1280px) {
  .s6-grid { grid-template-columns: 1fr; }
}
</style>
