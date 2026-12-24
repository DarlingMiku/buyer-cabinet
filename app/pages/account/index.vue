<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
useHead({ title: 'Мои заявки' })
</script>

<template>
  <div>
    <div class="page-title">
      <h1>Мои заявки</h1>
      <NuxtLink class="text-link" to="/"><ArrowLeft :size="16" /> В магазин</NuxtLink>
    </div>
    <AccountSections section="requests" />
  </div>
</template>
