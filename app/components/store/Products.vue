<script setup lang="ts">
import { Heart } from '@lucide/vue'
import { productPath, type Product } from '~/utils/catalog'
import { money } from '~/utils/order'

defineProps<{ products: Product[] }>()
const { state, toggleFavorite } = useShop()
</script>

<template>
  <div class="grid">
    <article v-for="(item, index) in products" :style="{ '--index': Math.min(index, 4) }" :key="item.sku" class="product">
      <button class="favorite" :aria-pressed="state.favorites.includes(item.sku)" :aria-label="'Избранное, ' + item.name" @click="toggleFavorite(item.sku)">
        <Heart :size="20" />
      </button>
      <NuxtLink class="product-link" :to="productPath(item.sku)">
        <span class="preview"><ProductThumbnail :sku="item.sku" share /></span>
        <strong class="cost">{{ money(item.price) }} <small>/ {{ item.unit }}</small></strong>
        <span class="name">{{ item.name }}</span>
      </NuxtLink>
      <p class="stock">В наличии</p>
      <StoreQuantity :sku="item.sku" :name="item.name" />
    </article>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 20px; }
.product { position: relative; display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--line); padding: 15px; border-radius: 15px; transition: border-color .2s, box-shadow .2s, transform .22s ease-out; }
.product:hover { border-color: color-mix(in srgb, var(--accent) 35%, var(--line)); box-shadow: 0 5px 25px #142b3710; }
.product-link { display: flex; flex-direction: column; flex: 1; }
.preview { display: grid; place-items: center; height: 162px; background: white; border-radius: 10px; }
.preview .thumbnail { width: 150px; height: 150px; border: 0; border-radius: 0; background-color: white; }
.preview .thumbnail { transition: transform .18s; }

.favorite { display: grid; place-items: center; position: absolute; top: 10px; right: 10px; color: #586976; border-radius: 50%; width: 36px; height: 36px; background: #ffffffeb; z-index: 1; }
.favorite:hover, .favorite[aria-pressed=true] { color: #d73e58; }
.favorite[aria-pressed=true] svg { fill: currentColor; }
.cost { font-size: 22px; font-weight: 710; letter-spacing: -.04em; margin: 10px 0 8px; }
.cost small { font-size: 12px; font-weight: 450; color: var(--muted); letter-spacing: normal; }
.name { font-size: 14px; line-height: 1.45; font-weight: 525; text-align: left; margin-bottom: auto; overflow-wrap: anywhere; }
.product-link:hover .name { color: var(--accent); }
.stock { color: var(--accent); font-size: 12px; margin: 12px 0 16px; }
.stock::before { content: ''; display: inline-block; height: 6px; width: 6px; border-radius: 50%; margin-right: 6px; background: currentColor; vertical-align: 2px; }
@media (max-width: 1130px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; } }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 660px) {
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .product { padding: 10px; border-radius: 12px; }
  .cost { font-size: 19px; }
  .preview { height: 132px; }
  .preview .thumbnail { width: min(120px, 94%); height: auto; aspect-ratio: 1; }
  .favorite { top: 4px; right: 4px; }
  .name { font-size: 13px; }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .product:hover { transform: translateY(-3px); }
  .product-link:hover .thumbnail { transform: scale(1.06); }
}
@media (prefers-reduced-motion: no-preference) {
  .product { animation: rise .34s cubic-bezier(.16,.76,.32,1) calc(var(--index) * 35ms) backwards; }
  @keyframes rise { from { opacity: 0; transform: translateY(12px); } }
}
</style>
