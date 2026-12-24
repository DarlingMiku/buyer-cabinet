<script setup lang="ts">
import { sections } from '~/utils/cabinet'
definePageMeta({
  validate: route => ['documents', 'shipments', 'company', 'updates'].includes(String(route.params.section)),
})
const route = useRoute()
const section = computed(() => route.params.section as keyof typeof sections)
useHead({ title: () => sections[section.value] })
</script>

<template>
  <div>
    <div class="page-title"><h1>{{ sections[section] }}</h1></div>
    <AccountSections :section="section" />
  </div>
</template>
