<script setup lang="ts">
import { ChevronRight, SearchX } from '@lucide/vue'
import { categories, searchCatalog } from '~/utils/catalog'
const route = useRoute()
const { ready } = useShop()
const category = computed(() => ready.value && categories.find(c => c.id === route.query.category))
const query = computed(() => ready.value && typeof route.query.q === 'string' ? route.query.q.trim() : '')
const title = computed(() => query.value ? 'Поиск «' + query.value + '»' : category.value ? category.value.name : 'Каталог товаров')
useHead({ title })
const sort = computed({
  get: () => ready.value && ['low', 'high'].includes(String(route.query.sort)) ? String(route.query.sort) : 'popular',
  set: (value: string) => {
    navigateTo({ path: '/catalog', query: { ...route.query, sort: value === 'popular' ? undefined : value } }, { replace: true })
  },
})
function changeCategory(event: Event) {
  const id = (event.target as HTMLSelectElement).value
  navigateTo({ path: '/catalog', query: id ? { category: id } : {} })
}
const products = computed(() => {
  const result = searchCatalog(query.value, category.value ? category.value.id : '')
  if (sort.value === 'low') result.sort((a, b) => a.price - b.price)
  if (sort.value === 'high') result.sort((a, b) => b.price - a.price)
  return result
})
</script>

<template>
  <div>
    <nav class="breadcrumbs" aria-label="Навигация">
      <NuxtLink to="/">Главная</NuxtLink>
      <ChevronRight />
      <template v-if="category || query"><NuxtLink to="/catalog">Каталог</NuxtLink><ChevronRight /></template>
      <span>{{ title }}</span>
    </nav>
    <div class="page-title">
      <h1>{{ title }} <small>{{ products.length }}</small></h1>
      <div class="filters">
        <select class="categories" :value="category ? category.id : ''" aria-label="Категория" @change="changeCategory">
          <option value="">Все категории</option>
          <option v-for="item in categories" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
        <select v-if="products.length > 1" v-model="sort" aria-label="Сортировка">
          <option value="popular">По умолчанию</option>
          <option value="low">Сначала дешевле</option>
          <option value="high">Сначала дороже</option>
        </select>
      </div>
    </div>
    <div v-if="products.length" :key="title" class="results">
      <StoreProducts :products="products" />
    </div>
    <div v-else class="shop-empty">
      <SearchX />
      <h2>По вашему запросу ничего не нашлось</h2>
      <p class="muted">Проверьте название или попробуйте другой артикул.</p>
      <NuxtLink to="/catalog" class="shop-action">Все товары</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
h1, .breadcrumbs span { overflow-wrap: anywhere; min-width: 0; }
small { color: var(--muted); font-size: 15px; letter-spacing: normal; font-weight: 500; vertical-align: 3px; }
.categories { display: none; }
select { background: var(--theme-surface); color: var(--ink); font: inherit; padding: 10px 12px; border: 1px solid var(--line); border-radius: 9px; cursor: pointer; }
@media (max-width: 1050px) {
  .categories { display: block; }
  .filters { display: flex; gap: 10px; }
}
@media (max-width: 740px) {
  .page-title { flex-direction: column; align-items: stretch; }
  .filters { gap: 7px; }
  select { flex: 1; min-width: 0; font-size: clamp(11px, 3.2vw, 14px); padding: 11px 5px; }
}
@media (prefers-reduced-motion: no-preference) {
  .results { animation: reveal .18s ease; }
  @keyframes reveal { from { opacity: .3; transform: translateY(3px); } }
}
</style>
