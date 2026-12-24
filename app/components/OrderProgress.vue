<script setup lang="ts">
import { Check, ChevronRight, CircleAlert } from '@lucide/vue'
import { steps, money, type OrderView } from '~/utils/order'
import source from '~/data/order.json'

const props = defineProps<{ order: OrderView }>()
const current = computed(() => steps.findIndex(step => step.id === props.order.stage))
const message = {
  received: 'Заявка принята. Подберём товары у поставщиков. От вас пока ничего не требуется.',
  matching: 'Подбираем тройник DN160/110 45°. Он не включён в счёт. Итог может измениться. Дождитесь окончания подбора.',
  invoiced: 'Все товары подобраны. Проверьте предложение и скачайте итоговый счёт. После оплаты начнём сборку.',
  assembling: 'Оплата получена. Собираем заказ и готовим товары к отгрузке. Дополнительных действий не требуется.',
  shipped: 'Все товары переданы перевозчику. При получении проверьте количество и состояние товаров.',
}
const shipping = computed(() => {
  if (props.order.stage === 'shipped') return 'Отгружено'
  const times = props.order.items.flatMap(item => item.shippingEta?.match(/\d+/g)?.map(Number) ?? [])
  if (!times.length) return 'Уточняется'
  const end = Math.max(...times)
  return Math.min(...times) + '–' + end + (end === 3 ? ' раб. дня' : ' раб. дней')
})
</script>

<template>
  <section class="summary" aria-label="Обработка заявки">
    <ol aria-label="Этапы заявки">
      <li
        v-for="(step, index) in steps"
        :key="step.id"
        :class="{
          done: index < current || order.stage === 'shipped',
          active: index === current && order.stage !== 'shipped',
        }"
        :aria-current="index === current ? 'step' : undefined"
      >
        <span class="marker">
          <Check v-if="index < current || order.stage === 'shipped'" :size="14" />
          <span v-else>{{ index + 1 }}</span>
        </span>
        <span>{{ step.label }}</span>
      </li>
    </ol>

    <div class="facts">
      <NuxtLink class="fact buyer" to="/account/company">
        <span>Покупатель</span>
        <strong>{{ source.payer.name }} <ChevronRight :size="15" /></strong>
        <small>ИНН {{ source.payer.inn }}</small>
      </NuxtLink>
      <div class="fact selection">
        <span>Подобрано</span>
        <strong>{{ order.counts.matched }} из {{ order.counts.all }} позиций</strong>
        <div class="bar" aria-hidden="true"><i :style="{ width: order.counts.matched / order.counts.all * 100 + '%' }" /></div>
      </div>
      <NuxtLink class="fact shipment" to="/account/shipments">
        <span>Отгрузка</span>
        <strong>{{ shipping }} <ChevronRight :size="15" /></strong>
        <small>{{ order.stage === 'shipped' ? 'Передано перевозчику' : 'После оплаты' }}</small>
      </NuxtLink>
      <div class="fact amount">
        <span>{{ order.invoice ? 'Сумма по счёту' : 'Счёт' }}</span>
        <div v-if="order.invoice && order.total !== null" class="total">
          <strong>{{ money(order.total) }}</strong>
          <UiBadge :tone="order.payment === 'paid' ? 'success' : 'warning'" dot>
            {{ order.payment === 'paid' ? 'Оплачен' : 'Не оплачен' }}
          </UiBadge>
        </div>
        <strong v-else>Не выставлен</strong>
        <NuxtLink v-if="order.invoice" to="/account/documents">Счёт № {{ order.invoice.number }} <ChevronRight :size="13" /></NuxtLink>
      </div>
    </div>
    <p class="notice"><CircleAlert :size="16" />{{ message[order.stage] }}</p>
  </section>
</template>

<style scoped>
.summary { margin-bottom: 36px; }
ol { display: flex; list-style: none; padding: 0; margin: 28px 0; }
li { display: flex; align-items: center; gap: 10px; font-weight: 530; font-size: 13px; color: var(--muted); }
li:not(:last-child) { flex: 1; }
li:not(:last-child)::after { content: ''; margin: 0 16px 0 6px; height: 2px; flex: 1; background: var(--line); }
.marker { flex: none; width: 25px; height: 25px; display: grid; place-items: center; background: var(--theme-surface-muted); font-weight: 620; font-size: 12px; border-radius: 50%; }
.done { color: var(--ink); }
.done .marker { color: var(--accent); background: var(--soft); }
.done svg { stroke-width: 2.6; }
li.done:not(:last-child)::after { background: var(--brand); }
.active { color: var(--accent); font-weight: 680; }
.active .marker { background: var(--brand); color: var(--theme-on-accent); box-shadow: 0 0 0 4px var(--soft); }
.facts {
  display: grid;
  grid-template-columns: 1.15fr .9fr .88fr 1.1fr;
  background: var(--theme-surface-inset);
  border: 1px solid var(--line);
  padding-block: 22px;
  border-radius: 14px;
}
.fact { padding: 0 clamp(18px, 2vw, 34px); display: flex; flex-direction: column; justify-content: space-between; min-height: 75px; gap: 7px; }
.fact + .fact { border-left: 1px solid var(--line); }
.fact > span { color: var(--muted); font-size: 13px; }
.fact strong { font-size: 16px; font-weight: 620; letter-spacing: -.025em; display: flex; align-items: center; gap: 6px; }
.fact small, .amount a { color: var(--secondary); font-size: 12px; line-height: 1.4; }
.fact svg { color: var(--muted); }
a.fact:hover strong, .amount a:hover { color: var(--accent); }
.bar { height: 6px; background: var(--theme-border); border-radius: 5px; margin-block: 5px; max-width: 150px; }
.bar i { display: block; height: 100%; background: var(--brand); border-radius: 5px; }
.total, .amount a { display: flex; align-items: center; gap: 10px; }
.total strong { font-size: 23px; font-weight: 700; white-space: nowrap; letter-spacing: -.025em; word-spacing: .07em; }
.amount a { gap: 3px; width: fit-content; }
.notice { color: var(--secondary); margin-top: 16px; display: flex; align-items: flex-start; font-size: 13px; gap: 9px; line-height: 1.55; }
.notice svg { margin-top: 2px; color: var(--accent); transform: rotate(180deg); }
@media (max-width: 1100px) {
  .fact { padding: 0 16px; }
  .fact strong { font-size: 14px; }
  .total strong { font-size: 19px; }
  .total { flex-wrap: wrap; gap: 6px; }
}
@media (max-width: 920px) {
  .facts { grid-template-columns: 1fr 1fr; gap: 22px 0; }
  .fact:nth-child(odd) { border-left: none; }
  ol { margin: 22px 0; }
  li { gap: 6px; font-size: 12px; }
  li:not(:last-child)::after { margin: 0 9px 0 3px; }
}
@media (max-width: 760px) {
  ol { margin-inline: -10px; }
  li, li:not(:last-child) { flex-direction: column; text-align: center; width: 20%; flex: none; position: relative; font-size: 11px; gap: 8px; }
  li > span:last-child { max-width: 75px; text-wrap: balance; }
  li:not(:last-child)::after { position: absolute; left: calc(50% + 17px); top: 12px; width: calc(100% - 34px); margin: 0; }
  .summary { margin-bottom: 26px; }
}
@media (max-width: 580px) {
  .facts { grid-template-columns: 1.1fr 1fr; padding: 0 14px 14px; gap: 16px 0; }
  .fact { min-height: 0; padding: 0; gap: 6px; }
  .fact > span, .fact small { font-size: 11px; }
  .fact.shipment { padding-left: 14px; border-left: 1px solid var(--line); }
  .fact.selection { border: 0; padding-right: 14px; }
  .bar { margin-block: 5px; height: 5px; }
  .fact.buyer { grid-column: 1 / -1; flex-direction: row; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
  .buyer > span, .buyer small { display: none; }
  .buyer strong { justify-content: space-between; width: 100%; font-size: 13px; }
  .fact.amount { grid-column: 1 / -1; grid-row: 1; border: 0; padding-top: 14px; flex-direction: row; flex-wrap: wrap; align-items: center; }
  .amount > span { width: 100%; font-size: 12px; }
  .amount a { display: none; }
  .total { width: 100%; justify-content: space-between; }
  .total strong { font-size: 24px; }
  .notice { font-size: 12px; margin-top: 12px; }
}
@media (max-width: 365px) {
  li, li:not(:last-child) { font-size: 9.5px; }
  .fact strong { font-size: 12px; }
  .total strong { font-size: 21px; }
}
</style>
