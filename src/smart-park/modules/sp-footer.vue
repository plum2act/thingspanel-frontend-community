<script setup lang="ts">
import { $t } from '@/locales'

defineOptions({ name: 'SpFooter' })

// S1 底部"数据来源与计算公式说明"折叠面板
// Excel: 数据采集链路 / 通信方式 / 协议寄存器 / 采集周期 — 全部覆盖
</script>

<template>
  <details
    class="sp-doc"
    open
  >
    <summary>{{ $t('smartPark.footer.designNote') }}</summary>
    <div class="sp-doc-bd">
      <h4>{{ $t('smartPark.footer.dataChain') }}</h4>
      <table>
        <thead>
          <tr>
            <th>{{ $t('smartPark.footer.device') }}</th>
            <th>{{ $t('smartPark.footer.comm') }}</th>
            <th>{{ $t('smartPark.footer.protocol') }}</th>
            <th>{{ $t('smartPark.footer.period') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ $t('smartPark.footer.device1') }}</td>
            <td>{{ $t('smartPark.footer.comm1') }}</td>
            <td>{{ $t('smartPark.footer.proto1') }}</td>
            <td>{{ $t('smartPark.footer.period1') }}</td>
          </tr>
          <tr>
            <td>{{ $t('smartPark.footer.device2') }}</td>
            <td>{{ $t('smartPark.footer.comm2') }}</td>
            <td>{{ $t('smartPark.footer.proto2') }}</td>
            <td>{{ $t('smartPark.footer.period2') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </details>
</template>

<style lang="scss" scoped>
.sp-doc {
  border: 1px dashed #1c4a9e;
  border-radius: 10px;
  background: rgba(6, 18, 44, 0.65);
  overflow: hidden;
}
.sp-doc > summary {
  cursor: pointer;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #7fd8ff;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sp-doc > summary::before { content: '▸'; transition: 0.2s; }
.sp-doc[open] > summary::before { transform: rotate(90deg); }

.sp-doc-bd { padding: 6px 16px 14px; font-size: 12px; color: #9fc3f0; line-height: 1.8; }
.sp-doc-bd h4 { font-size: 13px; color: #9fd4ff; margin: 6px 0 6px; }

.sp-doc-bd table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.sp-doc-bd th {
  background: rgba(20, 60, 130, 0.45);
  color: #bcd8ff;
  padding: 6px 8px;
  text-align: left;
  border: 1px solid #123c74;
  white-space: nowrap;
}
.sp-doc-bd td {
  padding: 6px 8px;
  border: 1px solid #123c74;
  vertical-align: top;
  color: #9fc3f0;
}
</style>
