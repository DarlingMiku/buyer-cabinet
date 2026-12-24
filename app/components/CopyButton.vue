<script setup lang="ts">
import { Copy, Check } from '@lucide/vue'

const props = defineProps<{ text: string, label: string }>()
const feedback = ref('')
let timer: ReturnType<typeof setTimeout>

async function copy() {
  clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(props.text)
    feedback.value = 'Скопировано'
  } catch {
    feedback.value = 'Копирование недоступно'
  }
  timer = setTimeout(() => { feedback.value = '' }, 2000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button type="button" class="icon-button copy" :aria-label="label" :title="label" @click="copy">
    <Check v-if="feedback === 'Скопировано'" :size="18" />
    <Copy v-else :size="18" />
    <span v-if="feedback" role="status">{{ feedback }}</span>
  </button>
</template>

<style scoped>
.copy { position: relative; color: var(--muted); }
.copy span {
  position: absolute;
  z-index: 4;
  top: 100%;
  right: 0;
  white-space: nowrap;
  color: var(--theme-on-accent);
  font-size: 13px;
  padding: 6px 10px;
  background-color: var(--brand);
  border-radius: 8px;
}
</style>
