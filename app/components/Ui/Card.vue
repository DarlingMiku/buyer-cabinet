<script setup lang="ts">
import { NuxtLink } from "#components"

type UiCardSize = "none" | "sm" | "md" | "lg"
type UiCardVariant = "surface" | "subtle" | "outlined"

const props = withDefaults(
    defineProps<{
        size?: UiCardSize
        variant?: UiCardVariant
        /** @deprecated Prefer the size scale. Kept while legacy call sites migrate. */
        padding?: string
        link?: string | null
    }>(),
    {
        size: "md",
        variant: "surface",
        padding: undefined,
        link: null,
    },
)

const sizePadding: Record<UiCardSize, string> = {
    none: "0",
    sm: "18px",
    md: "22px",
    lg: "28px",
}

const resolvedPadding = computed(() => props.padding || sizePadding[props.size])
</script>

<template>
    <component
        :is="link ? NuxtLink : 'div'"
        v-bind="link ? { to: link } : {}"
        :style="{ '--card-padding': resolvedPadding }"
        :class="['ui-card', `ui-card--${variant}`]"
    >
        <slot />
    </component>
</template>

<style lang="scss" scoped>
.ui-card {
    display: block;
    box-sizing: border-box;
    min-width: 0;
    border: 1px solid rgba(var(--theme-ink-rgb, 234, 234, 234), 0.1);
    border-radius: 20px;
    padding: var(--card-padding);
    color: $white;
    text-decoration: none;
    transition:
        border-color 0.18s ease,
        background-color 0.18s ease,
        transform 0.18s ease;

    &--surface {
        background: var(--theme-surface, #2a2a2a);
    }

    &--subtle {
        background: var(--theme-surface-inset, rgba(42, 42, 42, 0.58));
    }

    &--outlined {
        background: transparent;
    }

    &[href]:hover {
        border-color: rgba(158, 179, 254, 0.28);
        transform: translateY(-1px);
    }

    &[href]:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(158, 179, 254, 0.16);
    }
}
</style>
