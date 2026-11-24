<script setup lang="ts">
import { useSysSettingStore } from '@/store/modules/sys-setting'
import { APP_VERSION } from '@/constants/app'

defineOptions({
  name: 'GlobalFooter'
})

const sysSettingStore = useSysSettingStore()
// 版权年份取当前年份(随系统时间自动跨年)
const copyrightYear = new Date().getFullYear()
</script>

<template>
  <DarkModeContainer class="h-full flex-center">
    <div class="flex flex-wrap items-center justify-center gap-x-2 text-center text-xs text-[var(--n-text-color)]">
      <a href="#" target="_blank" rel="noopener noreferrer">
        Copyright &copy; {{ copyrightYear }} {{ sysSettingStore.system_name }} {{ APP_VERSION }}
      </a>
    </div>
  </DarkModeContainer>
</template>

<style scoped></style>
