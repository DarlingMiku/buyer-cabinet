<script setup lang="ts">
import { events } from '~/utils/cabinet'
import { steps, type Stage } from '~/utils/order'
const props = defineProps<{ stage: Stage }>()
const entries = computed(() => steps.slice(0, steps.findIndex(step => step.id === props.stage) + 1).reverse())
</script>

<template>
  <ol>
    <li v-for="entry in entries" :key="entry.id">
      <h3>{{ entry.label }}</h3>
      <p>{{ events[entry.id] }}</p>
    </li>
  </ol>
</template>

<style scoped>
ol { list-style: none; padding: 0; }
li { position: relative; padding-inline-start: 26px; }
li:not(:last-child) { padding-bottom: 24px; }
li:not(:last-child)::after { content: ''; position: absolute; top: 17px; left: 4px; bottom: -1px; width: 1px; background: var(--theme-border); }
li::before { content: ''; position: absolute; left: 0; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--muted); }
li:first-child::before { background: var(--brand); box-shadow: 0 0 0 4px var(--theme-accent-soft); }
p { color: var(--secondary); margin-top: 5px; font-size: 13px; line-height: 1.5; }
</style>
