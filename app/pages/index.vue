<script setup lang="ts">
import { ArrowRight, ChevronRight } from '@lucide/vue'
import { categories, catalog } from '~/utils/catalog'
useHead({ title: 'Маркетплейс инженерной сантехники' })
const featured = ['SUP-004', 'PVC-003', 'SUP-006', 'SUP-002', 'SUP-005', 'SUP-007', 'SUP-003', 'PVC-009', 'SUP-008', 'SUP-001']
  .map(sku => catalog.find(item => item.sku === sku)!)
</script>

<template>
  <div class="storefront">
    <section class="hero">
      <img src="~/assets/storefront-orange.webp" alt="" fetchpriority="high" width="2172" height="724">
      <div>
        <h1>Инженерная<br>сантехника</h1>
        <p>Всё для водоснабжения, отопления и канализации</p>
        <NuxtLink to="/catalog">Перейти в каталог <ArrowRight :size="18" /></NuxtLink>
      </div>
    </section>
    <section>
      <div class="shop-heading">
        <h2>Категории товаров</h2>
        <NuxtLink to="/catalog">Весь каталог <ChevronRight :size="16" /></NuxtLink>
      </div>
      <div class="shelf">
        <NuxtLink v-for="category in categories" :key="category.id" :to="{ path: '/catalog', query: { category: category.id } }">
          <span>{{ category.name }}</span>
          <ProductThumbnail :sku="category.photo" />
        </NuxtLink>
      </div>
    </section>
    <section>
      <div class="shop-heading">
        <h2>Популярные товары</h2>
        <NuxtLink to="/catalog">Все товары <ChevronRight :size="16" /></NuxtLink>
      </div>
      <StoreProducts :products="featured" />
    </section>
  </div>
</template>

<style scoped>
.storefront { display: grid; gap: 38px; grid-template-columns: minmax(0, 1fr); }
.hero {
  position: relative; overflow: hidden; border-radius: 20px; background: #ff7418; isolation: isolate;
  min-height: clamp(292px, 24.5vw, 350px); display: flex; align-items: center;
}
.hero img { position: absolute; right: 0; top: 0; height: 100%; width: auto; z-index: -2; }
.hero::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #ff8c35 0%, #ff8126 25%, transparent 52%); z-index: -1; }
.hero > div { padding: 38px 4.3%; color: #211a15; }
.hero h1 { font-size: clamp(42px, 4vw, 60px); line-height: 1.01; letter-spacing: -.047em; font-weight: 710; }
.hero p { margin: 16px 0 26px; font-size: clamp(15px, 1.17vw, 17px); line-height: 1.45; color: #322114; }
.hero a { display: inline-flex; gap: 18px; align-items: center; font-weight: 620; background: #211d1a; color: white; border-radius: 10px; height: 46px; padding: 0 20px; }
.hero a:hover { background: #413329; }
.hero a svg { transition: transform .18s ease; }
.hero a:hover svg { transform: translateX(3px); }
.shelf { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 14px; }
.shelf a {
  position: relative; overflow: hidden; min-height: 154px; padding: 16px 13px;
  background: #f3f5f6; border-radius: 14px; color: #182833; font-weight: 610; line-height: 1.23;
  transition: background .17s, color .17s;
}
.shelf a > span:first-child { position: relative; z-index: 1; display: block; max-width: 103px; }
.shelf .thumbnail {
  position: absolute; width: 102px; height: 102px; bottom: -3px; right: 3px; border: 0; border-radius: 0;
  background-color: white; mix-blend-mode: multiply; transition: transform .23s ease;
}
.shelf a:hover { background: #ffecdb; color: #a64208; }
.shelf a:hover .thumbnail { transform: translateY(-4px) scale(1.05); }
@media (max-width: 1120px) {
  .shelf { grid-template-columns: repeat(4, 1fr); }
  .shelf a { min-height: 112px; }
  .shelf .thumbnail { width: 85px; height: 85px; bottom: -4px; }
  .hero p { max-width: 250px; }
  .hero img { right: min(0px, calc(53% - 515px)); }
}
@media (max-width: 860px) {
  .hero { min-height: 264px; }
  .hero > div { padding-block: 30px; }
  .hero img { right: calc(53% - 480px); }
  .hero::before { background: linear-gradient(90deg, #ff8c35 2%, #ff8227e6 34%, transparent 62%); }
  .shelf { gap: 10px; }
  .shelf a { min-height: 130px; }
  .shelf .thumbnail { width: 74px; height: 74px; bottom: 1px; }
}
@media (max-width: 640px) {
  .storefront { gap: 28px; }
  .hero { min-height: 285px; align-items: start; border-radius: 15px; background: #ff8328; }
  .hero > div { padding: 23px 20px; }
  .hero h1 { font-size: clamp(32px, 8.4vw, 42px); }
  .hero p { max-width: 201px; font-size: 13px; margin: 12px 0 18px; }
  .hero img { top: auto; bottom: 0; width: 130%; height: auto; right: -16%; mask-image: linear-gradient(transparent, black 9%); }
  .hero::before { background: linear-gradient(90deg, #ff8328 15%, #ff8328e6 32%, transparent 53%); }
  .hero a { font-size: 12px; height: 37px; padding: 0 13px; gap: 8px; }
  .hero a svg { width: 15px; }
  .shelf { grid-template-columns: repeat(4, 1fr); gap: 12px 7px; }
  .shelf a { font-size: 11px; font-weight: 550; min-height: auto; display: flex; flex-direction: column-reverse; gap: 7px; justify-content: flex-end; align-items: center; text-align: center; background: none; color: var(--ink); padding: 0; overflow: visible; }
  .shelf a:hover { color: var(--accent); background: transparent; }
  .shelf .thumbnail { position: static; border: 7px solid #f3f5f6; background-color: #f3f5f6; mix-blend-mode: normal; border-radius: 12px; width: 100%; height: auto; aspect-ratio: 1; }
  .shelf a > span:first-child { text-wrap: balance; }
}
@media (max-width: 385px) {
  .shelf a { font-size: 10px; }
  .hero { min-height: 276px; }
  .hero > div { padding: 18px; }
  .hero p { margin: 10px 0 14px; }
  .hero a { padding-inline: 10px; }
  .shop-heading h2 { font-size: clamp(17px, 5.3vw, 20px); }
  .shop-heading a { flex: none; gap: 1px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) { .hero a svg, .shelf .thumbnail { transition: none; } }
</style>
