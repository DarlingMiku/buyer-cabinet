<script setup lang="ts">
const props = defineProps<{ sku: string, share?: boolean }>()
const movingSku = useState('moving-sku', () => '')
const position = computed(() => {
  const index = Number(props.sku.split('-').at(-1)) - 1
  return (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%'
})
</script>

<template>
  <span
    class="thumbnail"
    :class="{ supplies: sku.startsWith('SUP-'), shared: share && sku.toLowerCase() === movingSku }"
    aria-hidden="true"
    :style="{ backgroundPosition: position }"
  />
</template>

<style scoped>
.thumbnail {
  flex: none;
  display: inline-block;
  width: 84px;
  height: 84px;
  border: 6px solid #f8f9fa;
  background: #f8f9fa url('~/assets/products.webp') no-repeat;
  background-size: 300%;
  background-blend-mode: multiply;
  border-radius: 12px;
}
.thumbnail.supplies { background-image: url('~/assets/supplies.webp'); }
.shared { view-transition-name: product-photo; }
</style>
