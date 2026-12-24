<script setup lang="ts">
import { Bell, Building2, ChevronRight, ClipboardList, Files, Truck } from '@lucide/vue'
import { sections } from '~/utils/cabinet'
const route = useRoute()
const navigation = [
  { id: 'requests', path: '/account', icon: ClipboardList, short: 'Заявки' },
  { id: 'shipments', path: '/account/shipments', icon: Truck, short: 'Отгрузки' },
  { id: 'documents', path: '/account/documents', icon: Files, short: 'Счета' },
  { id: 'company', path: '/account/company', icon: Building2, short: 'Компания' },
  { id: 'updates', path: '/account/updates', icon: Bell, short: 'События' },
] as const
const current = computed(() => navigation.find(item => route.path.replace(/\/$/, '') === item.path) ?? navigation[0]!)
const insideOrder = computed(() => route.path.startsWith('/account/order'))
</script>

<template>
  <div class="account">
    <nav class="breadcrumbs" aria-label="Навигация">
      <NuxtLink to="/">Главная</NuxtLink><ChevronRight />
      <template v-if="current.id !== 'requests' || insideOrder">
        <NuxtLink to="/account">Личный кабинет</NuxtLink><ChevronRight />
        <span>{{ insideOrder ? 'Заявка' : sections[current.id] }}</span>
      </template>
      <span v-else>Личный кабинет</span>
    </nav>
    <nav class="account-navigation" aria-label="Личный кабинет">
      <NuxtLink v-for="item in navigation" :key="item.id" :to="item.path" :class="{ active: current.id === item.id }" :aria-label="sections[item.id]">
        <component :is="item.icon" :size="17" />
        <span class="full">{{ sections[item.id] }}</span><span class="short">{{ item.short }}</span>
      </NuxtLink>
    </nav>
    <slot />
  </div>
</template>

<style scoped>
.account-navigation { display: flex; gap: 8px; flex-wrap: wrap; padding-bottom: 20px; margin-bottom: 26px; border-bottom: 1px solid var(--line); }
.account-navigation a { padding: 11px 16px; border-radius: 9px; display: flex; align-items: center; gap: 8px; color: var(--secondary); font-size: 14px; font-weight: 560; }
.account-navigation a:hover { background: var(--theme-surface-inset); color: var(--accent); }
.account-navigation a.active { background: var(--soft); color: var(--accent); }
.short { display: none; }
@media (max-width: 950px) {
  .account-navigation { gap: 4px; padding-bottom: 12px; margin-bottom: 16px; }
  .account-navigation a { font-size: 13px; white-space: nowrap; padding: 10px; }
}
@media (max-width: 725px) {
  .account-navigation { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2px; margin-inline: -5px; }
  .account-navigation a { padding: 9px 0; gap: 5px; flex-direction: column; font-size: clamp(10px, 2.8vw, 12px); }
  .full { display: none; }
  .short { display: inline; }
}
</style>
