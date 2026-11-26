<script setup lang="ts">
/* ============================================================
   SpClock — 顶栏时钟
   独立组件:响应式更新局部化在组件内,避免父级(整棵10屏模板树)
   每秒重渲染导致全页合成闪烁(修复:sp-popup 每秒闪烁问题)
   ============================================================ */
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'SpClock' })

const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 1000)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })

function pad(n: number) { return String(n).padStart(2, '0') }
const clock = () => `${now.value.getFullYear()}-${pad(now.value.getMonth() + 1)}-${pad(now.value.getDate())} ${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(now.value.getSeconds())}`
</script>

<template>
  <span class="sp-clock">{{ clock() }}</span>
</template>
