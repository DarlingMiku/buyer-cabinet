<script setup lang="ts">
import { ChevronDown, Heart, LayoutGrid, MapPin, Moon, Search, ShoppingCart, Sun, UserRound, X } from '@lucide/vue'
import { THEME_STORAGE_KEY } from '~/utils/theme'
import { cities } from '~/composables/useShop'
import { categories } from '~/utils/catalog'

const { baseURL } = useRuntimeConfig().app
const route = useRoute()
const { state, quantity } = useShop()
const dark = ref(false)
const cityOpen = ref(false)
const query = ref('')

function toggleTheme() {
  dark.value = !dark.value
  const theme = dark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  try { localStorage.setItem(THEME_STORAGE_KEY, theme) } catch { /* Выбор сохранится до перезагрузки. */ }
}
function search() {
  const q = query.value.trim()
  navigateTo({ path: '/catalog', query: q ? { q } : {} })
}
function restoreSearch() {
  query.value = typeof route.query.q === 'string' ? route.query.q : ''
}
onMounted(() => {
  dark.value = document.documentElement.dataset.theme === 'dark'
  restoreSearch()
})
watch(() => route.fullPath, () => {
  restoreSearch()
  cityOpen.value = false
})
</script>

<template>
  <header class="store-header">
    <div class="utility">
      <div class="wrap utility-content">
        <button class="city" @click="cityOpen = true"><MapPin :size="15" /> {{ state.city }} <ChevronDown :size="13" /></button>
        <NuxtLink class="delivery" to="/help/delivery">Доставка и оплата</NuxtLink>
        <NuxtLink class="help" to="/help">Как оформить заявку</NuxtLink>
        <button class="theme" :aria-label="dark ? 'Светлая тема' : 'Тёмная тема'" :title="dark ? 'Светлая тема' : 'Тёмная тема'" @click="toggleTheme">
          <Sun v-if="dark" :size="16" /><Moon v-else :size="16" />
        </button>
      </div>
    </div>
    <div class="wrap mainbar">
      <NuxtLink class="logo" to="/" aria-label="СнабПро · Главная">
        <img :src="baseURL + 'mark.svg'" width="37" height="37" alt="">СнабПро
      </NuxtLink>
      <NuxtLink class="shop-action catalog" to="/catalog" aria-label="Каталог товаров">
        <LayoutGrid :size="18" /><span>Каталог</span>
      </NuxtLink>
      <form class="search" role="search" @submit.prevent="search">
        <input v-model="query" type="search" placeholder="Название или артикул" aria-label="Поиск по каталогу">
        <button v-if="query" class="erase" type="button" aria-label="Очистить" @click="query = ''"><X :size="16" /></button>
        <button type="submit" aria-label="Искать"><Search :size="20" /></button>
      </form>
      <nav aria-label="Покупки">
        <NuxtLink to="/favorites">
          <Heart /><span>Избранное</span>
          <b v-if="state.favorites.length" :key="state.favorites.length">{{ state.favorites.length }}</b>
        </NuxtLink>
        <NuxtLink to="/cart">
          <ShoppingCart /><span>Корзина</span>
          <b v-if="quantity" :key="quantity">{{ quantity }}</b>
        </NuxtLink>
        <NuxtLink to="/account" title="Личный кабинет" :class="{ inside: route.path.startsWith('/account') }">
          <UserRound /><span>Кабинет</span>
        </NuxtLink>
      </nav>
    </div>
    <nav v-if="!route.path.startsWith('/account') && !route.path.startsWith('/help')" class="wrap links" aria-label="Категории товаров">
      <NuxtLink
        v-for="category in categories"
        :key="category.id"
        :to="{ path: '/catalog', query: { category: category.id } }"
        :class="{ selected: route.query.category === category.id }"
      >{{ category.name }}</NuxtLink>
    </nav>
    <UiModal v-model="cityOpen" title="Выберите город" width="480px" align="center">
      <div class="cities">
        <button v-for="city in cities" :key="city" :aria-pressed="city === state.city" @click="state.city = city; cityOpen = false">{{ city }}</button>
      </div>
    </UiModal>
  </header>
</template>

<style scoped>
.store-header { border-bottom: 1px solid var(--line); }
.utility { background: var(--theme-surface-inset); }
.utility-content, .utility button, .mainbar, .logo, .links, .search, .mainbar nav { display: flex; align-items: center; }
.utility-content { min-height: 36px; gap: 24px; color: var(--secondary); font-size: 12.5px; font-weight: 480; }
.utility button { gap: 6px; min-height: 34px; }
.city { margin-right: auto; }
.utility a:hover, .utility .router-link-exact-active, .utility button:hover, .links a:hover, .mainbar nav a:hover, .mainbar nav .router-link-active, .mainbar nav .inside, .links .selected { color: var(--accent); }
.mainbar { padding-block: 20px; gap: 14px; }
.logo { gap: 8px; font-size: 26px; font-weight: 780; letter-spacing: -.055em; margin-right: 22px; }
.catalog { font-size: 15px; min-height: 46px; }
.search { flex: 1; border: 1.5px solid var(--brand); box-shadow: inset 0 0 0 .5px var(--brand); border-radius: 10px; height: 46px; padding: 0 4px 0 16px; }
.search:focus-within { box-shadow: inset 0 0 0 1px var(--brand), 0 0 0 3px var(--soft); }
.search input { flex: 1; border: 0; outline: 0; padding: 0; background: transparent; height: 100%; width: 100%; min-width: 0; font-size: 14px; }
.search input::placeholder { color: var(--muted); }
.search input::-webkit-search-cancel-button { display: none; }
.search button { display: grid; place-items: center; width: 42px; height: 36px; border-radius: 7px; color: var(--accent); }
.search .erase { width: 30px; color: var(--muted); }
.search button:hover { background: var(--soft); }
.mainbar nav { margin-left: 22px; gap: clamp(20px, 2.4vw, 37px); }
.mainbar nav a { display: grid; gap: 6px; justify-items: center; font-size: 12px; font-weight: 550; position: relative; }
.mainbar nav svg { height: 22px; width: 22px; }
.mainbar nav b { position: absolute; top: -7px; left: calc(50% + 5px); background: var(--brand); color: var(--theme-on-accent); font-size: 10px; min-width: 18px; line-height: 16px; text-align: center; padding: 0 4px; border-radius: 12px; border: 1px solid var(--theme-page); }
.links { gap: 24px; justify-content: space-between; font-size: 14px; font-weight: 515; padding-bottom: 17px; white-space: nowrap; overflow-x: auto; scrollbar-width: none; }
.links a { padding-block: 3px; }
.cities { display: grid; gap: 4px; }
.cities button { text-align: left; padding: 12px; border-radius: 8px; }
.cities button:hover, .cities button[aria-pressed=true] { color: var(--accent); background: var(--soft); }
@media (max-width: 1050px) {
  .mainbar { gap: 10px; }
  .logo, .mainbar nav { margin: 0; }
  .mainbar nav { margin-left: 10px; gap: 18px; }
  .logo { font-size: 22px; }
  .logo img { width: 31px; }
  .links { display: none; }
}
@media (max-width: 820px) {
  .mainbar { display: grid; grid-template-columns: auto 1fr; gap: 14px 9px; padding: 14px 0; }
  .mainbar nav { grid-row: 1; grid-column: 2; justify-self: end; gap: 24px; }
  .mainbar nav a { font-size: 11px; gap: 4px; }
  .catalog { min-height: 42px; }
  .search { height: 42px; }
  .search input { font-size: 16px; }
  .search input::placeholder { font-size: 13px; }
  .utility-content { font-size: 12px; gap: 16px; }
}
@media (max-width: 540px) {
  .utility .delivery, .catalog span { display: none; }
  .mainbar { grid-template-columns: 46px minmax(0, 1fr); }
  .logo { grid-column: 1 / -1; grid-row: 1; width: fit-content; gap: 5px; font-size: 21px; }
  .mainbar nav { gap: 16px; }
  .mainbar nav svg { height: 20px; width: 20px; }
  .mainbar nav a { font-size: 10px; }
  .catalog { padding: 0; }
  .search { min-width: 0; padding-left: 12px; }
}
@media (max-width: 370px) {
  .mainbar nav { gap: 10px; }
  .logo { font-size: 17px; }
  .logo img { width: 24px; }
  .mainbar nav a { font-size: 9px; }
  .utility-content { gap: 11px; font-size: 11px; }
}
</style>
