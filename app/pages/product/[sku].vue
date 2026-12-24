<script setup lang="ts">
import { ArrowLeft, ArrowRight, ChevronRight, ClipboardList, Heart, MapPin, Truck, ZoomIn, ZoomOut } from '@lucide/vue'
import { catalog, categories } from '~/utils/catalog'
import { productDetails, relatedProducts } from '~/utils/product'
import { money } from '~/utils/order'

const route = useRoute()
const router = useRouter()
const product = catalog.find(item => item.sku.toLowerCase() === route.params.sku)
if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
const category = categories.find(item => item.id === product.category)!
const categoryUrl = { path: '/catalog', query: { category: category.id } }
const details = productDetails[product.sku]!
const related = relatedProducts(product)
useHead({ title: product.name, meta: [{ name: 'description', content: details.description }] })

const { state, toggleFavorite, requests, ready } = useShop()
const count = computed(() => state.value.basket[product.sku] ?? 0)
const favorite = computed(() => state.value.favorites.includes(product.sku))
const enlarged = ref(false)
const sourceOrder = computed(() => ready.value ? requests.value.find(order => order.number === route.query.order) : undefined)
const line = computed(() => sourceOrder.value?.items.find(item => item.supplierSku === product.sku))
const previous = ref('')
onMounted(() => {
  const back = window.history.state?.back
  if (typeof back === 'string' && /^\/(?:catalog|favorites|cart|product\/[\w-]+|account\/order)?\/?(?:\?|$)/.test(back)) previous.value = back
})
const backLabel = computed(() => {
  if (sourceOrder.value && line.value) return 'К заявке № ' + sourceOrder.value.number
  if (previous.value.startsWith('/favorites')) return 'В избранное'
  if (previous.value.startsWith('/cart')) return 'В корзину'
  if (previous.value.startsWith('/catalog?q=')) return 'К результатам поиска'
  if (previous.value.startsWith('/product/')) return 'К предыдущему товару'
  if (previous.value === '/') return 'На главную'
  return 'В каталог'
})
function goBack() {
  if (previous.value) return router.back()
  if (sourceOrder.value && line.value) return navigateTo({ path: '/account/order', query: { number: sourceOrder.value.number } })
  return navigateTo(categoryUrl)
}
</script>

<template>
  <div class="detail">
    <nav class="breadcrumbs" aria-label="Навигация">
      <button class="return" @click="goBack"><ArrowLeft :size="16" />{{ backLabel }}</button>
      <NuxtLink to="/">Главная</NuxtLink><ChevronRight />
      <NuxtLink to="/catalog">Каталог</NuxtLink><ChevronRight />
      <NuxtLink :to="categoryUrl">{{ category.name }}</NuxtLink>
    </nav>
    <div v-if="line && sourceOrder" class="order-line">
      <ClipboardList :size="22" />
      <div>
        <NuxtLink :to="{ path: '/account/order', query: { number: sourceOrder.number } }">В заявке № {{ sourceOrder.number }} <ChevronRight :size="15" /></NuxtLink>
        <p>{{ line.clientName }}</p>
      </div>
      <strong v-if="line.lineTotalKopecks !== null && line.unitPriceKopecks !== null">
        {{ line.quantity }} {{ line.unit }} × {{ money(line.unitPriceKopecks) }} = {{ money(line.lineTotalKopecks) }}
      </strong>
    </div>
    <div class="layout">
      <button class="photo" :class="{ enlarged }" :aria-pressed="enlarged" :aria-label="enlarged ? 'Уменьшить фото' : 'Увеличить фото'" @click="enlarged = !enlarged">
        <ProductThumbnail :sku="product.sku" share />
        <span class="zoom"><ZoomOut v-if="enlarged" :size="19" /><ZoomIn v-else :size="19" /></span>
      </button>
      <div class="overview">
        <h1>{{ product.name }}</h1>
        <div class="meta">
          <span>Артикул {{ product.sku }} <CopyButton :text="product.sku" label="Скопировать артикул" /></span>
          <button class="wish" :aria-pressed="favorite" @click="toggleFavorite(product.sku)">
            <Heart :size="17" /> {{ favorite ? 'В избранном' : 'В избранное' }}
          </button>
        </div>
      </div>
      <section class="description">
        <h2>Характеристики</h2>
        <dl>
          <div v-for="(value, key) in details.specs" :key="key"><dt>{{ key }}</dt><dd>{{ value }}</dd></div>
        </dl>
        <h2>О товаре</h2>
        <p>{{ details.description }}</p>
      </section>
      <aside class="purchase">
        <div class="stock">В наличии</div>
        <div class="price">{{ money(product.price) }} <small>/ {{ product.unit }}</small></div>
        <StoreQuantity :sku="product.sku" :name="product.name" />
        <NuxtLink v-if="count" to="/cart" class="shop-action cart-link">
          В корзину · {{ money(count * product.price) }} <ArrowRight :size="17" />
        </NuxtLink>
        <div class="shipping">
          <p><MapPin :size="18" />{{ state.city }}</p>
          <p><Truck :size="18" /><span>Отгрузка через {{ product.eta }} после оплаты</span></p>
          <NuxtLink class="text-link" to="/help/delivery">Доставка и оплата <ChevronRight :size="15" /></NuxtLink>
        </div>
      </aside>
    </div>
    <section class="suggestions">
      <div class="shop-heading">
        <h2>С этим покупают</h2>
        <NuxtLink to="/catalog">Весь каталог <ChevronRight :size="16" /></NuxtLink>
      </div>
      <StoreProducts :products="related" />
    </section>
  </div>
</template>

<style scoped>
.breadcrumbs { margin-bottom: 28px; }
.return, .meta, .meta span, .wish, .shipping p, .order-line, .order-line a { display: flex; align-items: center; }
.return { gap: 7px; color: var(--ink); margin-right: 10px; padding-right: 18px; border-right: 1px solid var(--line); font-weight: 560; }
.return:hover, .wish:hover, .order-line a { color: var(--accent); }
.order-line { background: var(--soft); color: var(--ink); padding: 18px 22px; border-radius: 14px; gap: 15px; line-height: 1.5; margin-bottom: 24px; }
.order-line a { width: fit-content; gap: 5px; font-weight: 630; margin-bottom: 3px; }
.order-line strong { margin-left: auto; font-size: 16px; }
.layout {
  display: grid; align-items: start; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(295px, 26%);
  grid-template-areas: 'photo overview price' 'photo info price'; gap: 22px clamp(22px, 3vw, 46px);
  grid-template-rows: auto 1fr;
}
.photo { grid-area: photo; display: grid; place-items: center; width: 100%; aspect-ratio: 1; background: #f7f8f9; border-radius: 20px; position: relative; overflow: hidden; cursor: zoom-in; }
.photo .thumbnail { width: 93%; height: auto; aspect-ratio: 1; border: 0; border-radius: 0; background-color: #f7f8f9; transition: transform .42s cubic-bezier(.2,.8,.24,1); }
.photo.enlarged { cursor: zoom-out; }
.enlarged .thumbnail { transform: scale(1.38); }
.zoom { position: absolute; bottom: 14px; right: 14px; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; color: #303943; background: white; }
.overview { grid-area: overview; }
h1 { font-size: clamp(24px, 2.2vw, 32px); line-height: 1.17; text-wrap: pretty; }
.meta { flex-wrap: wrap; gap: 4px 17px; font-size: 13px; color: var(--muted); margin-top: 12px; }
.wish { gap: 6px; font-weight: 540; min-height: 34px; color: var(--ink); }
.wish[aria-pressed=true] svg { color: #d73e58; fill: currentColor; }
.description { grid-area: info; }
.description h2 { font-size: 18px; margin-bottom: 15px; }
dl { display: grid; gap: 13px; margin-bottom: 28px; }
dl div { display: flex; gap: 8px; align-items: baseline; line-height: 1.45; }
dl div::after { content: ''; order: 1; flex: 1; border-bottom: 1px dashed var(--line); }
dt, .description p, .shipping { color: var(--secondary); }
dd { order: 2; text-align: right; font-weight: 550; max-width: 53%; }
.description p { line-height: 1.65; }
.purchase { grid-area: price; padding: clamp(20px, 1.95vw, 28px); border-radius: 18px; border: 1px solid var(--line); box-shadow: 0 6px 24px #2513000a; background: var(--theme-surface); }
.stock { color: var(--accent); font-size: 13px; font-weight: 550; }
.stock::before { content: ''; display: inline-block; vertical-align: 2px; width: 7px; height: 7px; margin-right: 7px; border-radius: 50%; background: var(--brand); }
.price { margin: 10px 0 19px; font-size: 34px; font-weight: 720; letter-spacing: -.05em; }
.price small { font-size: 14px; color: var(--muted); font-weight: 460; letter-spacing: 0; }
.purchase :deep(.add), .purchase :deep(.quantity), .cart-link { font-size: 15px; min-height: 48px; }
.cart-link { width: 100%; margin-top: 10px; }
.shipping { border-top: 1px solid var(--line); padding-top: 20px; margin-top: 22px; display: grid; gap: 13px; line-height: 1.52; }
.shipping p { gap: 11px; align-items: flex-start; }
.shipping svg { margin-top: 1px; }
.shipping a { width: fit-content; }
.suggestions { margin-top: 52px; }
@media (max-width: 1060px) {
  .layout { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: 'photo overview' 'photo price' 'info info'; }
  .description { max-width: 720px; margin-top: 8px; }
  .price { font-size: 29px; }
  .shipping { gap: 10px; margin-top: 18px; padding-top: 16px; }
  .order-line { flex-wrap: wrap; }
}
@media (max-width: 700px) {
  .breadcrumbs { gap: 8px; margin-bottom: 15px; }
  .breadcrumbs a:first-of-type, .breadcrumbs > svg:first-of-type { display: none; }
  .return { padding-right: 10px; margin-right: 2px; }
  .layout { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'photo' 'overview' 'price' 'info'; grid-template-rows: auto; gap: 17px; }
  .photo { aspect-ratio: auto; height: clamp(215px, 66vw, 320px); border-radius: 15px; }
  .photo .thumbnail { width: auto; height: 94%; max-width: 100%; }
  h1 { font-size: 23px; }
  .meta { margin-top: 7px; }
  .purchase { padding: 17px; position: relative; }
  .price { margin: 0 0 14px; font-size: 27px; }
  .stock { position: absolute; top: 26px; right: 17px; font-size: 12px; }
  .shipping { font-size: 13px; }
  .suggestions { margin-top: 32px; }
  .order-line { padding: 14px; gap: 7px; margin-bottom: 16px; }
  .order-line > svg { display: none; }
  .order-line strong { margin: 0; font-size: 14px; }
}
@media (max-width: 1130px) { .suggestions :deep(.product:nth-child(n+5)) { display: none; } }
@media (min-width: 661px) and (max-width: 900px) { .suggestions :deep(.product:nth-child(4)) { display: none; } }
</style>
