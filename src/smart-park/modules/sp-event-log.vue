<script setup lang="ts">
import { computed, inject } from 'vue'
import { $t } from '@/locales'
import { SP_STATE_KEY, type SpState, type AlarmEvent } from '../sp-data'

defineOptions({ name: 'SpEventLog' })

const sp = inject<SpState>(SP_STATE_KEY)!

// 真实告警记录(/alarm/info);severity → 展示级
const sevLabelKey: Record<AlarmEvent['level'], string> = {
  high: 'levelFault',
  mid: 'levelAbnormal',
  low: 'levelWarning',
  unknown: 'levelAbnormal'
}

const hasData = computed(() => sp.alarms.length > 0)
</script>

<template>
  <div
    v-if="hasData"
    class="sp-evt"
  >
    <table class="sp-evt-tb">
      <thead>
        <tr>
          <th>{{ $t('smartPark.eventLog.time') }}</th>
          <th>{{ $t('smartPark.eventLog.source') }}</th>
          <th>{{ $t('smartPark.eventLog.content') }}</th>
          <th>{{ $t('smartPark.eventLog.level') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(e, i) in sp.alarms"
          :key="i"
        >
          <td class="sp-evt-time">{{ e.time }}</td>
          <td>{{ e.source }}</td>
          <td>{{ e.content }}</td>
          <td>
            <span :class="['sp-evt-tag', e.level]">{{ $t(`smartPark.eventLog.${sevLabelKey[e.level]}`) }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div
    v-else
    class="sp-na"
  >NA · {{ $t('smartPark.eventLog.title') }}</div>
</template>

<style lang="scss" scoped>
.sp-evt {
  width: 100%;
  height: 100%;
  min-height: 200px;
  max-height: 240px;
  overflow-y: auto;
}
.sp-evt-tb {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.sp-evt-tb th {
  background: rgba(20, 60, 130, 0.5);
  color: #bcd8ff;
  padding: 6px 8px;
  font-weight: 600;
  text-align: left;
  border-bottom: 1px solid #1c4a9e;
  white-space: nowrap;
}
.sp-evt-tb td {
  padding: 6px 8px;
  color: #9fc3f0;
  border-bottom: 1px solid #0f2f5f;
  white-space: nowrap;
}
.sp-evt-tb tr:hover td { background: rgba(42, 138, 240, 0.10); color: #e8f4ff; }
.sp-evt-time { font-family: 'Consolas', monospace; }

.sp-evt-tag {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 9px;
  font-size: 11px;
  line-height: 1.5;
}
.sp-evt-tag.high    { background: rgba(255, 77, 94, 0.16);  color: #ff4d5e; border: 1px solid rgba(255, 77, 94, 0.45); }
.sp-evt-tag.mid     { background: rgba(255, 139, 61, 0.16); color: #ff8b3d; border: 1px solid rgba(255, 139, 61, 0.45); }
.sp-evt-tag.low     { background: rgba(255, 197, 61, 0.16); color: #ffc53d; border: 1px solid rgba(255, 197, 61, 0.45); }
.sp-evt-tag.unknown { background: rgba(140, 160, 190, 0.16); color: #9fc3f0; border: 1px solid rgba(140, 160, 190, 0.3); }
</style>
