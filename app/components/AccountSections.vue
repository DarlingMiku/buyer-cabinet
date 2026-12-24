<script setup lang="ts">
import { Building2, ChevronRight, FileText, Truck } from '@lucide/vue'
import { shippingGroups, statuses, events, type Section } from '~/utils/cabinet'
import { money, shippingTime, orders } from '~/utils/order'
import source from '~/data/order.json'

defineProps<{ section: Section }>()
const { requests } = useShop()
const documents = orders.filter(order => order.invoice)
const shipmentOrders = orders.filter(order => order.stage !== 'received')
const fields = [
  ['Организация', source.payer.name],
  ['ИНН', source.payer.inn],
  ['КПП', source.payer.kpp],
  ['Адрес', source.payer.address],
  ['Электронная почта', source.payer.email],
] as const
</script>

<template>
  <div class="section-stack stack">
    <UiCard v-if="section === 'requests'" size="none">
      <NuxtLink v-for="order in requests" :key="order.number" :to="{ path: '/account/order', query: { number: order.number } }" class="request record">
        <div>
          <div class="heading">
            <h2>Заявка № {{ order.number }}</h2>
            <UiBadge :tone="order.stage === 'shipped' ? 'success' : 'info'" dot>{{ statuses[order.stage] }}</UiBadge>
          </div>
          <p class="muted">{{ order.date }}</p>
        </div>
        <div><p class="muted">Подобрано</p>{{ order.counts.matched }} из {{ order.counts.all }}</div>
        <div><p class="muted">Сумма</p><strong>{{ order.total === null ? 'Уточняется' : money(order.total) }}</strong></div>
        <ChevronRight class="arrow" :size="19" />
      </NuxtLink>
    </UiCard>
    <UiCard v-else-if="section === 'documents'" size="none">
      <div v-for="order in documents" :key="order.number" class="record">
        <FileText class="sign" :size="23" />
        <NuxtLink :to="{ path: '/account/order', query: { number: order.number } }" class="description">
          <h2>Счёт № {{ order.number }} от {{ order.date }}</h2>
          <p class="muted">{{ order.payment === 'paid' ? 'Оплачен' : 'Не оплачен' }} · Заявка № {{ order.number }}</p>
        </NuxtLink>
        <strong v-if="order.total !== null">{{ money(order.total) }}</strong>
        <InvoiceDownload v-if="order.invoice" :invoice="order.invoice" />
      </div>
    </UiCard>
    <UiCard v-else-if="section === 'company'" padding="var(--pad)" class="company">
      <div class="heading"><Building2 :size="19" /><h2>Покупатель и плательщик</h2></div>
      <dl class="details">
        <div v-for="[key, value] in fields" :key="key">
          <dt>{{ key }}</dt>
          <dd>{{ value }}<CopyButton :text="value" :label="'Скопировать поле «' + key + '»'" /></dd>
        </div>
      </dl>
    </UiCard>
    <template v-else-if="section === 'shipments'">
      <UiCard v-for="order in shipmentOrders" :key="order.number" padding="var(--pad)">
        <div class="heading">
          <Truck :size="19" />
          <NuxtLink :to="{ path: '/account/order', query: { number: order.number } }"><h2>Заявка № {{ order.number }}</h2></NuxtLink>
          <UiBadge tone="info" dot>{{ order.stage === 'shipped' ? 'Отгружено' : order.payment === 'paid' ? 'На сборке' : 'После оплаты' }}</UiBadge>
        </div>
        <details v-for="group in shippingGroups(order)" :key="group.eta ?? 'pending'">
          <summary>{{ group.eta ? shippingTime(group.eta) : 'Срок уточняется' }} · {{ group.quantity }} шт.</summary>
          <ul>
            <li v-for="item in group.items" :key="item.id">
              <span>{{ item.supplierName || item.clientName }}</span>
              <strong>{{ item.quantity }} {{ item.unit }}</strong>
            </li>
          </ul>
        </details>
      </UiCard>
    </template>
    <UiCard v-else size="none">
      <NuxtLink v-for="order in requests" :key="order.number" class="record" :to="{ path: '/account/order', query: { number: order.number } }">
        <div class="description">
          <h2>Заявка № {{ order.number }}</h2>
          <p class="muted">{{ order.stage === 'matching' ? 'Подобрано 9 из 10 позиций. Доступен предварительный счёт.' : events[order.stage] }}</p>
        </div>
        <ChevronRight class="arrow" :size="19" />
      </NuxtLink>
    </UiCard>
  </div>
</template>

<style scoped>
.company { max-width: 800px; }
.record, .heading, dd, li { display: flex; align-items: center; gap: 12px; }
.record { padding: var(--pad); gap: 22px; }
.record + .record, .details > div, details { border-top: 1px solid var(--line); }
h2 { font-size: 16px; letter-spacing: -.02em; }
.request { display: grid; grid-template-columns: minmax(0, 1fr) 18% 18% auto; }
.record:hover .arrow { color: var(--accent); transform: translateX(3px); }
.arrow { transition: transform .2s ease; }
a.record:hover { background: var(--theme-surface-inset); }
.section-stack :deep(.ui-card) { overflow: hidden; }
a:hover h2, .sign { color: var(--accent); }
.record p { margin-top: 5px; }
.request > div:not(:first-child) p { margin: 0 0 6px; }
.description { flex: 1; }
.details { margin-top: 20px; }
.details > div { display: grid; grid-template-columns: minmax(155px, 30%) 1fr; align-items: center; gap: 10px; padding-block: 11px; }
dt { color: var(--muted); font-size: 13px; }
dd { justify-content: space-between; font-weight: 530; }
details { margin-top: 17px; padding-top: 15px; }
summary { color: var(--accent); cursor: pointer; font-weight: 550; }
ul { list-style: none; padding: 4px 0 0; }
li { padding-top: 12px; font-size: 13px; line-height: 1.4; }
li strong { margin-left: auto; white-space: nowrap; }
@media (max-width: 720px) {
  .request { grid-template-columns: 1fr 1fr auto; }
  .request > div:first-child { grid-column: 1 / -1; }
  .heading { flex-wrap: wrap; }
  .record { flex-wrap: wrap; gap: 15px; }
  .record .ui-button { width: 100%; }
  .record h2 { font-size: 14px; }
  .details > div { grid-template-columns: 1fr; gap: 2px; }
  .record .sign { display: none; }
}
</style>
