<script setup lang="ts">
import { ArrowLeft, CircleCheck, History } from '@lucide/vue'
import { statuses } from '~/utils/cabinet'
import { mainOrder } from '~/utils/order'

const route = useRoute()
const { requests, ready } = useShop()
const order = computed(() => requests.value.find(item => item.number === (route.query.number || mainOrder.number)))
const title = computed(() => order.value ? 'Заявка № ' + order.value.number : 'Заявка не найдена')
const showHistory = ref(false)
const created = ref(false)
useHead({ title })
onMounted(() => {
  if (route.query.created === '1') {
    created.value = true
    navigateTo({ path: route.path, query: { number: route.query.number } }, { replace: true })
  }
})
</script>

<template>
  <div>
    <NuxtLink class="back" to="/account"><ArrowLeft :size="16" /> Все заявки</NuxtLink>
    <template v-if="ready && order">
      <div v-if="created" class="success" role="status"><CircleCheck :size="18" /> Заявка создана и сохранена в личном кабинете.</div>
      <div class="page-title">
        <div class="title-content">
          <h1>{{ title }}</h1>
          <CopyButton :text="order.number" label="Скопировать номер заявки" />
          <UiBadge :tone="order.stage === 'shipped' ? 'success' : 'info'" size="md" dot>{{ statuses[order.stage] }}</UiBadge>
        </div>
        <div class="actions">
          <UiButton variant="secondary" class="history" label="История" aria-label="История заявки" @click="showHistory = true">
            <template #leading><History /></template>
          </UiButton>
          <InvoiceDownload v-if="order.invoice" :invoice="order.invoice" />
        </div>
      </div>
      <OrderProgress :order="order" />
      <OrderItems :key="order.number" :order="order" />
      <UiModal v-model="showHistory" title="История заявки" :description="'№ ' + order.number + ' от ' + order.date" width="510px" align="center">
        <OrderHistory :stage="order.stage" />
      </UiModal>
    </template>
    <h1 v-else-if="ready">Заявка не найдена</h1>
  </div>
</template>

<style scoped>
.success { border-radius: 10px; background: var(--soft); color: var(--accent); padding: 13px; display: flex; gap: 9px; margin-bottom: 18px; }
</style>
