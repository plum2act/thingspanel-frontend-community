<script setup lang="ts">
import { $t } from '@/locales'

defineOptions({ name: 'SpFeePie' })

// 峰谷费率电能(645 00-00-01-XX-01 费率 1~63)后端无费率维度聚合接口,
// 分路占比需按出线分组电能求和,均无数据源 → 整卡 NA
</script>

<template>
  <div class="sp-na">
    NA · {{ $t('smartPark.feeShare.title') }}
  </div>
</template>

<style lang="scss" scoped>
.sp-na { height: 100%; min-height: 200px; }
</style>
