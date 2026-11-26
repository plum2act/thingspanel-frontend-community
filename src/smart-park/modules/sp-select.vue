<script setup lang="ts">
/* ============================================================
   SpSelect — 深色自绘下拉(替代原生 <select>)
   原生 select 的弹出层由浏览器渲染,深色大屏下弹层白底/错位;
   本组件完全掌控下拉样式与对齐(与 .sp-sel 视觉一致)。
   ============================================================ */
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'SpSelect' })

const props = defineProps<{
  /** 显示文本列表 */
  options: string[]
  /** 可选:与 options 一一对应的值;缺省时直接回传显示文本 */
  values?: string[]
  modelValue?: string
}>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const current = ref(props.modelValue ?? props.options[0] ?? '')

function choose(opt: string) {
  current.value = opt
  const idx = props.options.indexOf(opt)
  emit('update:modelValue', props.values ? (props.values[idx] ?? opt) : opt)
  open.value = false
}

function onDocClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div
    ref="rootRef"
    class="sp-select"
  >
    <button
      type="button"
      class="sp-select-trigger"
      @click.stop="open = !open"
    >
      <span>{{ current }}</span>
      <span
        class="sp-select-arrow"
        :class="{ open }"
      >▾</span>
    </button>
    <ul
      v-if="open"
      class="sp-select-menu"
    >
      <li
        v-for="opt in options"
        :key="opt"
        class="sp-select-opt"
        :class="{ active: opt === current }"
        @click.stop="choose(opt)"
      >{{ opt }}</li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.sp-select { position: relative; display: inline-block; }

.sp-select-trigger {
  display: inline-flex; align-items: center; justify-content: space-between; gap: 8px;
  min-width: 130px;
  background: #0e2b5c; color: #e8f4ff;
  border: 1px solid #1c4a9e; border-radius: 5px;
  padding: 5px 10px; font-size: 12px; outline: none;
  cursor: pointer; text-align: left;
}
.sp-select-trigger:hover { border-color: #2a8af0; }

.sp-select-arrow {
  font-size: 10px; color: #6f93c6;
  transition: transform 0.15s;
}
.sp-select-arrow.open { transform: rotate(180deg); }

.sp-select-menu {
  position: absolute; top: calc(100% + 4px); left: 0;
  min-width: 100%; width: max-content; max-height: 260px; overflow-y: auto;
  margin: 0; padding: 4px; list-style: none;
  background: #0e2b5c;
  border: 1px solid #1c4a9e; border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
  z-index: 1000;
}
.sp-select-opt {
  padding: 6px 10px; font-size: 12px; color: #9fc3f0;
  border-radius: 4px; cursor: pointer; white-space: nowrap;
}
.sp-select-opt:hover { background: rgba(42, 138, 240, 0.18); color: #e8f4ff; }
.sp-select-opt.active { color: #00d4ff; background: rgba(0, 212, 255, 0.1); }
</style>
