<script setup lang="ts">
/* ============================================================
   S2 0.4kV 配电系统图 — 单线图 + 选中设备参数(设计稿 02 屏)
   数据:sp-design-data.ts 示范值;真实接入后替换 S2_* 常量
   ============================================================ */
import { S2_SELECTED_DEVICE, S2_TRANSFORMERS, S2_FEEDERS } from '../sp-design-data'

defineOptions({ name: 'SpScreen2' })

const FEEDER_COLORS: Record<string, string> = {
  g: '#2ee6a6',
  b: '#2a8af0',
  y: '#ffc53d',
  r: '#ff4d5e',
  gy: '#4a5a75'
}
</script>

<template>
  <section
    id="sp-s2"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">02</span>
      <h2>0.4kV 配电系统图</h2>
      <span class="sp-tip">点击变压器编号 / 分路断路器可下钻到对应监测/告警界面；颜色规则：绿色=合闸运行、灰色=分闸/停电、红色=故障跳闸</span>
    </div>

    <div class="sp-toolbar">
      <label>配电房</label>
      <select class="sp-sel">
        <option>1# 配电房</option>
        <option>2# 配电房</option>
      </select>
      <label>电压等级</label>
      <select class="sp-sel">
        <option>0.4kV 低压系统</option>
        <option>10kV 高压系统</option>
      </select>
      <button class="sp-btn">刷新单线图</button>
      <a href="#sp-s3"><button class="sp-btn ghost">查看分路详情</button></a>
      <span class="sp-tip-r">遥信状态字 <code>04-CC-30-01</code> BIT0~BITn 对应 DI1/DI2 开关量采集</span>
    </div>

    <div class="sp-row s2-grid">
      <!-- 左:选中设备参数 -->
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />选中设备参数（实时）
        </div>
        <div class="sp-panel-bd">
          <div
            v-for="card in [S2_SELECTED_DEVICE.lineVoltage, S2_SELECTED_DEVICE.phaseCurrent]"
            :key="card.label"
            class="sp-kpi s2-kpi"
          >
            <div class="k-name">{{ card.label }}</div>
            <div class="k-val s2-kpi-val">
              {{ card.values }} <span class="u">{{ card.unit }}</span>
            </div>
            <div class="sp-src"><b>源</b> Modbus <code>1008~1012</code> 线电压（float）；低压侧直接为一次值</div>
          </div>
          <div class="sp-kpi s2-kpi">
            <div class="k-name">{{ S2_SELECTED_DEVICE.power.label }}</div>
            <div class="k-val s2-kpi-val">
              {{ S2_SELECTED_DEVICE.power.values }} <span class="u">{{ S2_SELECTED_DEVICE.power.unit }}</span>
              / {{ S2_SELECTED_DEVICE.power.pf }}
            </div>
            <div class="sp-src"><b>源</b> Modbus <code>1030</code> 、<code>1054</code>；无功 <code>1038</code></div>
          </div>
          <div class="sp-kpi s2-kpi">
            <div class="k-name">当前告警状态字</div>
            <div class="k-val s2-kpi-val">{{ S2_SELECTED_DEVICE.alarmWord.value }}</div>
            <div class="k-sub">{{ S2_SELECTED_DEVICE.alarmWord.desc }}</div>
            <div class="sp-src"><b>源</b> DL/T645 <code>04-CC-30-02</code> 保护运行状态字；Modbus 状态/事件召测</div>
          </div>
        </div>
      </div>

      <!-- 右:单线图 SVG -->
      <div class="sp-panel">
        <div class="sp-panel-hd">
          <span class="sp-bar" />单线图 · 实时潮流（母排电压 / 分路电流）
          <span class="sp-rt">低压面板式电流模块采集位置：变压器总开关 + 各低压出线开关</span>
        </div>
        <div class="sp-panel-bd s2-svg-box">
          <svg
            viewBox="0 0 960 420"
            class="sp-chart-box"
          >
            <defs>
              <marker
                id="spArG"
                viewBox="0 0 8 6"
                refX="6"
                refY="3"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path
                  d="M0,0 L8,3 L0,6 Z"
                  fill="#2ee6a6"
                />
              </marker>
              <linearGradient
                id="spBusGrad"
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
            <text
              x="460"
              y="28"
              text-anchor="middle"
              fill="#e8f4ff"
              font-size="14"
              font-weight="600"
            >0.4kV 低压配电系统单线图（示范 2 段母线 / 6 回出线）</text>

            <!-- 变压器进线 -->
            <g
              v-for="(tf, i) in S2_TRANSFORMERS"
              :key="tf.name"
              :transform="`translate(20, ${80 + i * 100})`"
            >
              <rect
                x="0"
                y="0"
                width="110"
                height="80"
                rx="5"
                fill="rgba(20,60,130,.35)"
                stroke="#2a8af0"
                stroke-width="1.5"
              />
              <text
                x="55"
                y="22"
                text-anchor="middle"
                fill="#7fd8ff"
                font-size="11"
                font-weight="600"
              >{{ tf.name }}</text>
              <text
                x="55"
                y="40"
                text-anchor="middle"
                fill="#2ee6a6"
                font-size="10"
                font-family="Consolas"
              >{{ tf.oilTemp }}</text>
              <text
                x="55"
                y="56"
                text-anchor="middle"
                fill="#2ee6a6"
                font-size="10"
                font-family="Consolas"
              >{{ tf.oilLevel }}</text>
              <text
                x="55"
                y="72"
                text-anchor="middle"
                fill="#2ee6a6"
                font-size="10"
                font-family="Consolas"
              >{{ tf.loadRate }}</text>
              <line
                x1="110"
                y1="40"
                x2="150"
                y2="40"
                stroke="#ffc53d"
                stroke-width="2.5"
              />
              <circle
                cx="135"
                cy="40"
                r="5"
                fill="#2ee6a6"
                stroke="#fff"
                stroke-width="1"
              />
              <text
                x="140"
                y="32"
                fill="#e8f4ff"
                font-size="10"
              >{{ tf.qf }}</text>
            </g>

            <!-- 双母线 + 联络开关 -->
            <rect
              x="150"
              y="100"
              width="720"
              height="10"
              rx="2"
              fill="url(#spBusGrad)"
            />
            <rect
              x="150"
              y="200"
              width="720"
              height="10"
              rx="2"
              fill="url(#spBusGrad)"
            />
            <text
              x="830"
              y="95"
              fill="#ff8b3d"
              font-size="11"
            >母线 U≈399V</text>
            <text
              x="830"
              y="225"
              fill="#ff8b3d"
              font-size="11"
            >母线 U≈398V</text>
            <line
              x1="520"
              y1="110"
              x2="520"
              y2="200"
              stroke="#6f93c6"
              stroke-width="1.5"
              stroke-dasharray="4"
            />
            <circle
              cx="520"
              cy="155"
              r="5"
              fill="#6f93c6"
              stroke="#fff"
              stroke-width="1"
            />
            <text
              x="528"
              y="152"
              fill="#6f93c6"
              font-size="10"
            >联络 QFL（分闸）</text>

            <!-- 出线回路 -->
            <g transform="translate(200,110)">
              <g
                v-for="(f, i) in S2_FEEDERS"
                :key="f.id"
                :transform="`translate(${i * 110}, 0)`"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="50"
                  stroke="#e8f4ff"
                  stroke-width="1.5"
                  marker-end="url(#spArG)"
                />
                <rect
                  x="-6"
                  y="-8"
                  width="12"
                  height="16"
                  rx="2"
                  :fill="FEEDER_COLORS[f.color]"
                />
                <text
                  x="-22"
                  y="-14"
                  :fill="FEEDER_COLORS[f.color]"
                  font-size="10"
                >{{ f.name }}</text>
                <text
                  x="-22"
                  y="66"
                  :fill="FEEDER_COLORS[f.color]"
                  font-family="Consolas"
                  font-size="10"
                >{{ f.current }} / {{ f.status }}</text>
              </g>
            </g>

            <text
              x="760"
              y="155"
              fill="#9fc3f0"
              font-size="11"
            >变压器总进线面板式电流模块</text>
            <text
              x="760"
              y="170"
              fill="#6f93c6"
              font-size="10"
            >采集点：QF1、QF2 下口 + 各出线开关</text>
          </svg>
        </div>
      </div>
    </div>

    <details class="sp-doc">
      <summary>② 配电系统图 数据来源与计算公式说明</summary>
      <div class="sp-doc-bd">
        <p><b>采集位置：</b>每台变压器总开关（低压侧总开关）安装 1 台低压面板式电流模块，采集总进线三相电压/电流/功率/电能/需量；每条低压出线开关安装 1 台同类模块（含 2 路开关量），实现分路电量与断路器位置监视。电压/电流/功率颜色规则：绿（&lt;80%In）、黄（80~100%In）、红（&gt;In/故障）、灰（停电/分闸）。</p>
        <h4>关键数据项</h4>
        <table>
          <tr><th>展示数据</th><th>数据源</th><th>开发公式</th></tr>
          <tr><td>三相电压 Ua/Ub/Uc、线电压</td><td><code>Modbus 1000~1005</code>（float）</td><td class="sp-frm">直接显示一次值（低压侧变比为 1）</td></tr>
          <tr><td>三相电流 Ia/Ib/Ic</td><td><code>Modbus 1016~1020</code></td><td class="sp-frm">I一次 = I二次 × CT变比（645 04-00-03-06 / Modbus 10048）</td></tr>
          <tr><td>总有功/无功/视在功率、功率因数、频率</td><td><code>Modbus 1030/1038/1046/1054/1056</code></td><td class="sp-frm">装置实时计算，平台乘以 CT变比得一次侧功率</td></tr>
          <tr><td>开关位置（合/分）</td><td>DI1/DI2 空节点 + 645 <code>04-CC-30-01</code></td><td class="sp-frm">BIT0=DI1；BIT1=DI2；1=合，0=分/跳闸</td></tr>
          <tr><td>变压器油温/油位/压力</td><td>监测装置 Modbus <code>0~5</code> 或 645 <code>B0-8B-01~03</code></td><td class="sp-frm">油温/10（℃）；压力/1000（kPa）</td></tr>
        </table>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.s2-grid { grid-template-columns: 22% 78%; }
.s2-kpi { margin-bottom: 10px; }
.s2-kpi-val { font-size: 18px; }
.s2-svg-box { height: 420px; }
.sp-tip-r { margin-left: auto; font-size: 11px; color: #6f93c6; }
.sp-tip-r code {
  background: #061634; border: 1px solid #123c74; color: #7fd8ff;
  border-radius: 3px; padding: 0 4px; font-family: 'Consolas', monospace; font-size: 10px;
}
@media (max-width: 1280px) {
  .s2-grid { grid-template-columns: 1fr; }
}
</style>
