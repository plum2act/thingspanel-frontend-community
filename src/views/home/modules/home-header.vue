<script setup lang="ts">
import { computed } from 'vue'
import { $t } from '@/locales'
import { useAuthStore } from '@/store/modules/auth'

defineOptions({ name: 'HomeHeader' })

const props = defineProps<{ alarmCount?: number }>()
const emit = defineEmits<{ refresh: [] }>()

const authStore = useAuthStore()

const userName = computed(() => authStore.userInfo.userName || 'User')

const greetingWord = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return $t('home.greetingMorning')
  if (h < 18) return $t('home.greetingAfternoon')
  return $t('home.greetingEvening')
})

const hasAlarm = computed(() => (props.alarmCount ?? 0) > 0)
</script>

<template>
  <div class="home-header">
    <div class="hello">
      <h1>{{ greetingWord }},{{ userName }} 👋</h1>
      <p v-if="hasAlarm" v-html="$t('home.alarmHint', { count: `<b style='color:#f97316'>${props.alarmCount}</b>` })"></p>
      <p v-else>{{ $t('home.noAlarmHint') }}</p>
    </div>
    <div class="h-right">
      <span class="badge">{{ $t('home.platformVersion') }}</span>
      <span class="online"><span class="dot"></span>{{ $t('home.realtimeConnected') }}</span>
      <button class="refresh-btn" @click="emit('refresh')">↻ {{ $t('home.refresh') }}</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(100, 108, 255, 0.08), rgba(139, 92, 246, 0.03));
  border: 1px solid #eef0ff;
  border-radius: 14px;
  padding: 16px 20px;
}

.hello h1 { margin: 0; font-size: 19px; font-weight: 700; color: #1e293b; }
.hello p { margin: 4px 0 0; font-size: 12px; color: #64748b; }

.h-right { display: flex; align-items: center; gap: 14px; }

.badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: #646cff;
  background: rgba(100, 108, 255, 0.1);
  border: 1px solid rgba(100, 108, 255, 0.25);
  padding: 3px 9px;
  border-radius: 6px;
}

.online { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.67); }

.refresh-btn {
  font-size: 12px;
  color: #646cff;
  background: rgba(100, 108, 255, 0.08);
  border: 1px solid rgba(100, 108, 255, 0.25);
  padding: 6px 14px;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.15s;
}
.refresh-btn:hover { background: rgba(100, 108, 255, 0.16); }

@media (max-width: 768px) {
  .home-header { flex-direction: column; align-items: flex-start; gap: 12px; }
}
</style>
