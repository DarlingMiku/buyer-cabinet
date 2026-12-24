<script setup lang="ts">
import { ChevronRight, Heart } from '@lucide/vue'
import { catalog } from '~/utils/catalog'
useHead({ title: 'Избранное' })
const { state, ready } = useShop()
const list = computed(() => catalog.filter(product => state.value.favorites.includes(product.sku)))
</script>

<template>
  <div>
    <nav class="breadcrumbs" aria-label="Навигация"><NuxtLink to="/">Главная</NuxtLink><ChevronRight /><span>Избранное</span></nav>
    <div class="page-title"><h1>Избранное</h1></div>
    <StoreProducts v-if="list.length" :products="list" />
    <div v-else-if="ready" class="shop-empty">
      <Heart /><h2>В избранном пока нет товаров</h2>
      <p class="muted">Нажмите на сердечко в карточке товара, чтобы сохранить его здесь.</p>
      <NuxtLink to="/catalog" class="shop-action">Перейти в каталог</NuxtLink>
    </div>
  </div>
</template>
