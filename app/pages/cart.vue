<script setup lang="ts">
import { ArrowRight, ChevronRight, ShoppingCart, Trash2 } from '@lucide/vue'
import { money } from '~/utils/order'
import { productPath } from '~/utils/catalog'
import source from '~/data/order.json'

useHead({ title: 'Корзина' })
const { basket, quantity, total, setQuantity, checkout, ready } = useShop()
const submitting = ref(false)

async function submit() {
  if (submitting.value) return
  const number = checkout()
  if (!number) return
  submitting.value = true
  await navigateTo({ path: '/account/order', query: { number, created: '1' } })
}
</script>

<template>
  <div>
    <nav class="breadcrumbs" aria-label="Навигация"><NuxtLink to="/">Главная</NuxtLink><ChevronRight /><span>Корзина</span></nav>
    <div class="page-title"><h1>Корзина</h1></div>
    <div v-if="basket.length" class="cart-grid">
      <div>
        <article v-for="line in basket" :key="line.product.sku">
          <NuxtLink :to="productPath(line.product.sku)" :aria-label="line.product.name" tabindex="-1">
            <ProductThumbnail :sku="line.product.sku" share />
          </NuxtLink>
          <div class="description">
            <h3><NuxtLink :to="productPath(line.product.sku)">{{ line.product.name }}</NuxtLink></h3>
            <p class="muted">{{ money(line.product.price) }} за {{ line.product.unit }}</p>
          </div>
          <div class="stepper"><StoreQuantity :sku="line.product.sku" :name="line.product.name" /></div>
          <strong>{{ money(line.quantity * line.product.price) }}</strong>
          <button class="icon-button" :aria-label="'Удалить из корзины, ' + line.product.name" @click="setQuantity(line.product.sku, 0)"><Trash2 :size="17" /></button>
        </article>
        <NuxtLink to="/catalog" class="text-link">Продолжить покупки <ChevronRight :size="16" /></NuxtLink>
      </div>
      <aside>
        <h2>Ваша заявка</h2>
        <p>{{ source.payer.name }}</p>
        <div class="spread"><span>Товары</span><strong>{{ quantity }} шт.</strong></div>
        <div class="spread subtotal"><span>Итого</span><strong>{{ money(total) }}</strong></div>
        <p class="muted">После подбора поставщик подтвердит цены и сроки. Заявка появится в личном кабинете.</p>
        <button class="shop-action" :disabled="submitting" @click="submit">Создать заявку <ArrowRight :size="16" /></button>
      </aside>
    </div>
    <div v-else-if="ready && !submitting" class="shop-empty">
      <ShoppingCart /><h2>Корзина пока пуста</h2>
      <NuxtLink class="shop-action" to="/catalog">Перейти в каталог</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.cart-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(315px, 30%); align-items: start; gap: 30px; }
article { display: grid; grid-template-columns: auto minmax(0, 1fr) 135px minmax(96px, auto) auto; align-items: center; gap: 20px; padding: 20px 0; border-top: 1px solid var(--line); }
article strong { font-size: 15px; text-align: right; }
h3 { line-height: 1.4; margin-bottom: 5px; }
h3 a:hover { color: var(--accent); }
.text-link { margin-top: 20px; }
aside { border-radius: 16px; padding: 24px; background: var(--theme-surface-inset); display: grid; gap: 18px; }
.subtotal { border-top: 1px solid var(--line); padding-top: 17px; font-size: 18px; }
.subtotal strong { font-size: 22px; }
@media (max-width: 1060px) { .cart-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 700px) {
  article { grid-template-columns: 63px minmax(0, 1fr) auto; gap: 12px 8px; }
  .thumbnail { height: 63px; width: 63px; }
  .stepper { grid-column: 1 / 2; grid-row: 2; width: 130px; }
  article strong { grid-column: 2 / 4; grid-row: 2; justify-self: end; }
  article button { grid-column: 3; grid-row: 1; }
  h3 { font-size: 14px; }
}
</style>
