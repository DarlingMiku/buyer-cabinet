<script setup lang="ts">
withDefaults(
    defineProps<{
        minWidth?: string
        bordered?: boolean
    }>(),
    {
        minWidth: "0",
        bordered: false,
    },
)
</script>

<template>
    <div :class="['ui-table-shell', { 'ui-table-shell--bordered': bordered }]">
        <div class="ui-table-shell__inner" :style="{ minWidth }">
            <slot />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.ui-table-shell {
    width: 100%;
    min-width: 0;
    overflow-x: auto;

    &--bordered {
        border: 1px solid rgba(var(--theme-ink-rgb, 234, 234, 234), 0.08);
        border-radius: 14px;
    }

    &__inner {
        width: 100%;
    }

    :deep(table) {
        width: 100%;
        border-collapse: collapse;
    }
}
</style>
