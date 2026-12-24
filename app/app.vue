<script setup lang="ts">
import { legacyAccountPath } from '~/utils/cabinet'

useShopStorage()
useHead({ titleTemplate: title => title ? title + ' · СнабПро' : 'СнабПро' })

// При статической сборке Nuxt восстанавливает исходный URL после гидратации.
const route = useRoute()
const router = useRouter()
const movingSku = useState('moving-sku', () => '')
if (import.meta.client) {
  router.beforeEach((to, from) => {
    movingSku.value = String(to.params.sku || from.params.sku || '')
  })
}
onNuxtReady(() => {
  watch(() => route.hash, hash => {
    const path = legacyAccountPath(hash)
    if (path) router.replace(path)
  }, { immediate: true })
})
</script>

<template>
  <div class="cabinet">
    <NuxtRouteAnnouncer />
    <StoreHeader />
    <main class="wrap shop-content">
      <NuxtPage />
    </main>
    <footer class="store-footer">
      <div class="wrap">
        <NuxtLink to="/">СнабПро</NuxtLink>
        <NuxtLink to="/catalog">Каталог</NuxtLink>
        <NuxtLink to="/help">Помощь</NuxtLink>
        <NuxtLink to="/account">Личный кабинет</NuxtLink>
      </div>
    </footer>
  </div>
</template>
