<script setup lang="ts">
import ProductThumbnail from '~/components/ProductThumbnail.vue'
import { ChevronRight, Clock3, CornerDownRight, Search, SearchX, X } from '@lucide/vue'
import { filterItems, money, shippingTime, type OrderView, type Position, type ProductFilter } from '~/utils/order'
import { productPath } from '~/utils/catalog'

const props = defineProps<{ order: OrderView }>()
const filters = computed(() => [
  { value: 'all', label: 'Все', count: props.order.counts.all },
  { value: 'matched', label: 'Подобраны', count: props.order.counts.matched },
  { value: 'pending', label: props.order.stage === 'received' ? 'Ожидают' : 'В подборе', count: props.order.counts.pending },
].map(option => ({ ...option, disabled: !option.count, panelId: 'filtered-items' })))
const filter = ref<ProductFilter>('all')
const query = ref('')
const visibleItems = computed(() => filterItems(props.order.items, filter.value, query.value))
const expanded = ref<number>()

function reset() {
  filter.value = 'all'
  query.value = ''
}
function open(item: Position) {
  if (item.supplierSku) return navigateTo(productLink(item.supplierSku))
  expanded.value = expanded.value === item.id ? undefined : item.id
}
function productLink(sku: string) {
  return { path: productPath(sku), query: { order: props.order.number } }
}
function changeFilter(value: string | number) {
  if (value === 'all' || value === 'matched' || value === 'pending') filter.value = value
}
</script>

<template>
  <UiCard class="products" size="none" role="region" aria-label="Состав заявки">
    <div class="toolbar">
      <h2>Состав заявки</h2>
      <UiTabs
        :model-value="filter"
        id="item-tabs"
        :items="filters"
        size="sm"
        aria-label="Фильтр по статусу позиции"
        @update:model-value="changeFilter"
      />
      <div class="search">
        <Search :size="16" />
        <input v-model="query" type="search" placeholder="Поиск по товарам" aria-label="Поиск по товарам и артикулам">
        <button v-if="query" type="button" class="icon-button" aria-label="Очистить поиск" @click="query = ''"><X :size="16" /></button>
      </div>
    </div>
    <div id="filtered-items" role="tabpanel" :aria-labelledby="'item-tabs-tab-' + filters.findIndex(o => o.value === filter)">
      <UiTableShell v-if="visibleItems.length">
        <table aria-label="Позиции заявки">
          <thead>
            <tr>
              <th class="index" scope="col">№</th>
              <th scope="col">Товар поставщика</th>
              <th class="count" scope="col">Кол-во</th>
              <th class="price" scope="col">Цена за ед.</th>
              <th class="sum" scope="col">Сумма</th>
              <th class="eta" scope="col">Отгрузка</th>
              <th class="more" scope="col" aria-label="Подробнее"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in visibleItems" :key="item.id" @click="open(item)">
              <td class="index">{{ item.id }}</td>
              <td class="name">
                <div class="product">
                  <ProductThumbnail v-if="item.supplierSku" :sku="item.supplierSku" share />
                  <div>
                    <NuxtLink v-if="item.supplierSku" class="position" :to="productLink(item.supplierSku)" @click.stop>{{ item.supplierName }}</NuxtLink>
                    <button v-else class="position" type="button" :aria-expanded="expanded === item.id" @click.stop="open(item)">
                      <span class="pending">
                        <Clock3 :size="14" /> {{ order.stage === 'received' ? 'Ожидает подбора' : 'Подбираем товар' }}
                      </span>
                    </button>
                    <small><CornerDownRight :size="13" /> В заявке: {{ item.clientName }}</small>
                    <small v-if="!item.supplierSku && expanded === item.id" class="explanation">Поставщик ещё не подтвердил товар. Цена и срок появятся после подбора. Позиция не входит в сумму счёта.</small>
                  </div>
                </div>
              </td>
              <td class="count"><span class="mobile-label">Кол-во</span>{{ item.quantity }} {{ item.unit }}</td>
              <td class="price"><span class="mobile-label">Цена</span>{{ item.unitPriceKopecks === null ? '—' : money(item.unitPriceKopecks) }}</td>
              <td class="sum"><span class="mobile-label">Сумма</span>{{ item.lineTotalKopecks === null ? '—' : money(item.lineTotalKopecks) }}</td>
              <td class="eta">
                <span class="mobile-label">Отгрузка</span>
                <span v-if="order.stage === 'shipped'">Отгружено</span>
                <template v-else-if="item.shippingEta">
                  {{ shippingTime(item.shippingEta).replace('рабочих', 'раб.') }}
                  <small>после оплаты</small>
                </template>
                <span v-else>Уточняется</span>
              </td>
              <td class="more"><ChevronRight :size="15" :class="{ down: !item.supplierSku && expanded === item.id }" /></td>
            </tr>
          </tbody>
        </table>
      </UiTableShell>
      <div v-else role="status" class="empty">
        <SearchX :size="28" />
        <strong>Товары не найдены</strong>
        <UiButton variant="text" label="Сбросить поиск и фильтр" @click="reset" />
      </div>
      <div class="spread items-footer">
        <span aria-live="polite">Показано {{ visibleItems.length }} из {{ order.counts.all }}</span>
        <span v-if="order.total !== null">По всей заявке <strong>{{ money(order.total) }}</strong></span>
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.products { overflow: hidden; container-type: inline-size; }
.toolbar {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  padding: 18px var(--pad) 14px;
  gap: 14px;
}
.toolbar h2 { grid-column: 1 / -1; }
.search {
  justify-self: end;
  width: min(230px, 100%);
  border: 1px solid var(--theme-border);
  border-radius: 11px;
  min-height: 39px;
  padding-inline: 12px 2px;
  color: var(--muted);
  display: flex;
  align-items: center;
  background: var(--theme-surface-inset);
}
.search input {
  outline: none;
  background: none;
  border: 0;
  height: 36px;
  flex: 1;
  min-width: 0;
  width: 100%;
  color: var(--ink);
  font-size: 13px;
  padding: 0 8px;
}
.search input::-webkit-search-cancel-button { display: none; }
.search input::placeholder { color: var(--muted); opacity: 1; }
.search:focus-within { border-color: var(--brand); }
table { table-layout: fixed; text-align: left; }
th, td { padding: 14px 7px; border-block: 1px solid var(--line); }
th { background: rgba(var(--theme-ink-rgb), .018); white-space: nowrap; padding-block: 11px; font-size: 12px; font-weight: 580; color: var(--muted); }
td { font-size: 14px; font-weight: 480; font-variant-numeric: tabular-nums; }
tbody tr { cursor: pointer; transition: background .15s; }
tbody tr:hover, tbody tr:focus-within { background: rgba(var(--theme-ink-rgb), .035); }
tbody tr:hover .more { color: var(--accent); }
.index { width: 5%; text-align: center; padding-inline: 4px; color: var(--muted); }
td.index { font-size: 12px; }
.product { display: flex; align-items: center; gap: 14px; }
.product .thumbnail { width: 45px; height: 45px; border-width: 4px; border-radius: 9px; }
.position { font-size: 14px; font-weight: 610; text-align: left; line-height: 1.4; letter-spacing: -.012em; }
.position:hover { color: var(--accent); }
.more svg { transition: transform .2s ease; }
.more .down { transform: rotate(90deg); }
.explanation { color: var(--secondary); padding-top: 6px; }
.name small { display: flex; align-items: baseline; gap: 5px; text-wrap: pretty; }
.name svg { align-self: flex-start; margin-top: 1px; }
.count, .price, .sum { text-align: right; white-space: nowrap; }
.count { width: 9%; }
.price { width: 11%; }
.sum { width: 12%; }
td.sum { font-weight: 670; }
.eta { width: 16%; text-align: left; padding-left: 3%; }
td.eta { font-size: 13px; }
td small { display: block; color: var(--muted); font-size: 12px; font-weight: 420; margin-top: 4px; line-height: 1.4; }
.more { width: 4%; padding: 0 12px 0 0; color: var(--muted); text-align: right; line-height: 1; }
.pending { display: flex; align-items: center; gap: 6px; color: var(--theme-warning, #ffc382); }
.mobile-label { display: none; }
.items-footer { padding: 18px var(--pad); color: var(--muted); font-size: 12px; }
.items-footer strong { font-size: 15px; color: var(--ink); margin-left: 8px; }
.empty { display: grid; justify-items: center; text-align: center; padding: 35px 18px; color: var(--muted); gap: 16px; }
@container (min-width: 805px) {
  .toolbar { grid-template-columns: 1fr auto min(235px, 27%); align-items: center; padding-block: 16px; }
  .toolbar h2 { grid-column: auto; }
}
@container (max-width: 930px) {
  th { font-size: 11px; }
  td, .position { font-size: 13px; }
  .product .thumbnail { display: none; }
}
@container (max-width: 755px) {
  .price { width: 13%; }
  .sum { width: 13.5%; }
  .eta { padding-left: 1.8%; width: 17%; }
  .more { padding-right: 7px; width: 3.5%; }
}
@container (max-width: 650px) {
  .toolbar { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .search { grid-row: 2; width: 100%; }
  .search input { font-size: 16px; }
  .search input::placeholder { font-size: 13px; }
  .toolbar :deep(.ui-tabs__item) { flex: 1 1 auto; padding: 0 3px; font-size: 11px; gap: 4px; }
  .toolbar :deep(.ui-tabs__count) { padding: 0 3px; height: 18px; min-width: 17px; }
  table, tbody { display: block; }
  thead { display: none; }
  tr {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px 8px;
    padding: var(--pad);
    border-top: 1px solid var(--line);
    position: relative;
  }
  td, td.index, td.price, td.sum, td.count, td.eta, td.more { padding: 0; width: auto; border: 0; }
  .mobile-label { display: block; color: var(--muted); font-size: 11px; font-weight: 520; margin-bottom: 4px; }
  .index, .more { position: absolute; top: calc(var(--pad) + 2px); }
  .index { left: var(--pad); }
  .more { right: var(--pad); }
  .name { grid-column: 1 / -1; padding-inline: 23px 15px; }
  .position { font-size: 14px; text-wrap: pretty; }
  .name small { font-size: 12px; }
  .count { text-align: left; }
  .price { text-align: center; }
  td.eta { grid-column: 1 / -1; display: flex; column-gap: 4px; align-items: center; flex-wrap: wrap; font-size: 12px; }
  .eta .mobile-label { margin: 0 auto 0 0; }
  .eta small { display: inline; margin: 0; }
  .items-footer { border-top: 1px solid var(--line); flex-wrap: wrap; }
}
@container (max-width: 340px) {
  .toolbar :deep(.ui-tabs__item) { font-size: 10px; }
  .toolbar :deep(.ui-tabs) { gap: 0; padding: 3px; }
}
</style>
