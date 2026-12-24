<script setup lang="ts">
import { Minus, Plus, ShoppingCart } from '@lucide/vue'
const props = defineProps<{ sku: string, name: string }>()
const { state, setQuantity } = useShop()
const count = computed(() => state.value.basket[props.sku] || 0)
</script>

<template>
  <div v-if="count" class="quantity" role="group" :aria-label="'Количество — ' + name">
    <button :aria-label="'Уменьшить количество, ' + name" @click="setQuantity(sku, count - 1)"><Minus :size="17" /></button>
    <strong aria-live="polite"><span :key="count">{{ count }} шт.</span></strong>
    <button :disabled="count >= 999" :aria-label="'Увеличить количество, ' + name" @click="setQuantity(sku, count + 1)"><Plus :size="17" /></button>
  </div>
  <button v-else class="add" :aria-label="'В корзину, ' + name" @click="setQuantity(sku, 1)">
    <ShoppingCart :size="17" /> В корзину
  </button>
</template>

<style scoped>
.add, .quantity { display: flex; align-items: center; width: 100%; border-radius: 9px; font-size: 14px; min-height: 41px; }
.add { background: var(--theme-button-primary); color: var(--theme-on-accent); gap: 9px; justify-content: center; font-weight: 590; }
.add:hover { background: var(--theme-button-primary-hover); }
.quantity { background: var(--soft); color: var(--accent); justify-content: space-between; }
.quantity button { width: 40px; height: 41px; display: grid; place-items: center; }
.quantity button:hover { color: var(--ink); }
.quantity button:disabled { opacity: .4; }
.quantity span { display: block; white-space: nowrap; }
@media (prefers-reduced-motion: no-preference) {
  .quantity span { animation: count-in .24s cubic-bezier(.15,.83,.3,1.3); }
  @keyframes count-in { from { opacity: .35; transform: translateY(4px) scale(.93); } }
}
@media (max-width: 460px) { .add, .quantity { font-size: 13px; } }
</style>
