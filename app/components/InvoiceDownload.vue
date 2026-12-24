<script setup lang="ts">
import { Download } from '@lucide/vue'
import type { OrderView } from '~/utils/order'

defineProps<{ invoice: NonNullable<OrderView['invoice']>, block?: boolean }>()
const { baseURL } = useRuntimeConfig().app
</script>

<template>
  <UiButton
    class="download"
    variant="primary"
    :block="block"
    :href="baseURL + 'materials/' + invoice.filename"
    :download="invoice.filename"
    label="Скачать счёт"
  >
    <template #leading><Download /></template>
    <template #trailing><span class="format">PDF</span></template>
  </UiButton>
</template>

<style scoped>
.format { font-size: 10px; font-weight: 720; opacity: .8; }
.download :deep(.ui-button__icon:last-child) { width: auto; margin-left: 2px; }
</style>
