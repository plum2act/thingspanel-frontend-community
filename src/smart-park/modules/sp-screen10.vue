<script setup lang="ts">
/* ============================================================
   S10 数据架构与公式总表 — 设计稿 10 屏(开发落地速查)
   ============================================================ */
import { S10_DATA_ROWS } from '../sp-design-data'

defineOptions({ name: 'SpScreen10' })
</script>

<template>
  <section
    id="sp-s10"
    class="sp-screen"
  >
    <div class="sp-screen-hd">
      <span class="sp-no">10</span>
      <h2>数据架构与公式总表</h2>
      <span class="sp-tip">界面中所有数据项的设备来源、寄存器/数据标识、换算公式、采集周期与展示策略，供开发团队落地使用</span>
    </div>

    <div class="sp-toolbar">
      <span class="sp-pill">本表覆盖：低压面板式电流模块 + 油浸变压器状态监测装置</span>
      <button
        class="sp-btn ghost"
        @click="() => window.print()"
      >打印设计说明</button>
    </div>

    <div class="sp-panel">
      <div class="sp-panel-hd">
        <span class="sp-bar" />界面数据项 → 来源与公式一览
      </div>
      <div class="sp-panel-bd s10-scroll">
        <table class="sp-tb s10-tb">
          <thead>
            <tr>
              <th class="s10-w-module">界面/模块</th>
              <th class="s10-w-item">数据项</th>
              <th class="s10-w-src">数据源</th>
              <th class="s10-w-frm">计算公式/显示规则</th>
              <th class="s10-w-period">采集周期</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in S10_DATA_ROWS"
              :key="`${r.module}-${r.item}`"
            >
              <td>{{ r.module }}</td>
              <td>{{ r.item }}</td>
              <td class="s10-code">{{ r.source }}</td>
              <td class="sp-frm">{{ r.formula }}</td>
              <td>{{ r.period }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="sp-panel s10-mt">
      <div class="sp-panel-hd">
        <span class="sp-bar" />通信协议与寄存器速查
      </div>
      <div class="sp-panel-bd s10-quick">
        <div>
          <h4>低压面板式电流模块（Modbus-RTU）</h4>
          <p><b>实时遥测：</b>UA/UB/UC <code>1000/1002/1004</code>；线电压 <code>1008~1012</code>；IA/IB/IC <code>1016/1018/1020</code>；相有功/总 <code>1024~1030</code>；无功 <code>1032~1038</code>；视在 <code>1040~1046</code>；功率因数 <code>1048~1054</code>；频率 <code>1056</code>；零序/剩余 <code>1068/1072</code>；谐波 <code>4000/5000</code> 起。</p>
          <p><b>参数/定值：</b>额定电流 <code>10013</code>；CT变比 <code>10048</code>；保护压板 <code>12001~12015</code>；保护定值 <code>12100~12130</code>。</p>
          <p><b>命令：</b>遥控 DO1/DO2 <code>9010~9017</code>；故障录波 <code>52100</code>；时间 <code>10000~10006</code>。</p>
          <p><b>DL/T645：</b>正向有功 <code>00-01-00-00</code>；电压 <code>02-01-01</code>；电流 <code>02-02-01</code>；瞬时总有功 <code>02-03-00</code>；需量 <code>02-80-00</code>；遥信 <code>04-CC-30-01</code>；保护运行状态字 <code>04-CC-30-02</code>；CT变比 <code>04-00-03-06</code>。</p>
        </div>
        <div>
          <h4>油浸变压器状态监测装置（Modbus-RTU / DL/T645）</h4>
          <p><b>实时数据寄存器：</b>压力 <code>0~1</code>；油温 <code>2~3</code>；油位 <code>4~5</code>。</p>
          <p><b>状态寄存器：</b>油位低 <code>200</code>；油温保护 <code>201</code>；压力保护 <code>202</code>；DI1~DI4 <code>203~206</code>。</p>
          <p><b>设置寄存器：</b>油温保护值 <code>100</code>；油温延时 <code>101</code>；压力保护值 <code>102</code>；压力延时 <code>103</code>；油位保护开关 <code>104</code>；油温报警值 <code>106</code>；压力报警值 <code>108</code>；继电器 1~4 <code>120~123</code>。</p>
          <p><b>DL/T645：</b>压力 <code>B0-8B-01</code>；油温 <code>B0-8B-02</code>；油位 <code>B0-8B-03</code>；告警状态字 <code>B0-8B-04</code>；开关量状态字 <code>B0-8B-05</code>。</p>
        </div>
      </div>
    </div>

    <details
      class="sp-doc"
      open
    >
      <summary>⑩ 开发实施建议</summary>
      <div class="sp-doc-bd">
        <h4>技术架构建议</h4>
        <p><b>边缘层：</b>智能台区终端/边缘网关通过 RS-485 或载波轮询面板式电流模块与变压器状态监测装置，将 Modbus/DL/T645 数据解析后按 MQTT/HTTP 上送云平台。</p>
        <p><b>平台层：</b>时序数据库存储遥测、电能、需量、事件；关系型数据库存储设备档案、拓扑、定值、告警规则；前端使用 Vue/React + ECharts 实现大屏与二级页面。</p>
        <p><b>数据安全：</b>装置支持 SM2/SM4 国密算法、身份认证与指令解密；平台侧启用 TLS、字段级签名、操作审计，满足电力监控系统安全防护规定。</p>
        <h4>界面开发优先级建议</h4>
        <p>P0：总览大屏、0.4kV 系统图、变压器状态监测、实时告警列表、历史告警查询。<br>P1：分路电能量计量、变压器需量查询、停电主动感知。<br>P2：能耗管理分析、碳排计算、报告导出。</p>
      </div>
    </details>
  </section>
</template>

<style lang="scss" scoped>
.s10-scroll { overflow: auto; max-height: 480px; }
.s10-tb { font-size: 11.5px; }
.s10-w-module { min-width: 110px; }
.s10-w-item { min-width: 150px; }
.s10-w-src { min-width: 180px; }
.s10-w-frm { min-width: 260px; }
.s10-w-period { min-width: 90px; }
.s10-code { font-family: 'Consolas', monospace; font-size: 11px; color: #7fd8ff; }
.s10-mt { margin-top: 12px; }
.s10-quick {
  display: grid; grid-template-columns: 50% 50%;
  font-size: 12px; color: #9fc3f0; line-height: 2;
}
.s10-quick h4 { color: #9fd4ff; margin-bottom: 4px; }
.s10-quick p { margin-bottom: 6px; }
.s10-quick code {
  background: #061634; border: 1px solid #123c74; color: #7fd8ff;
  border-radius: 3px; padding: 0 5px;
  font-family: 'Consolas', monospace; font-size: 11px;
}
@media (max-width: 1280px) {
  .s10-quick { grid-template-columns: 1fr; }
}
</style>
