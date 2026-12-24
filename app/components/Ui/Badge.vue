<script setup lang="ts">
withDefaults(
    defineProps<{
        label?: string
        tone?: "neutral" | "info" | "success" | "warning" | "danger" | "purple"
        size?: "sm" | "md"
        dot?: boolean
    }>(),
    {
        label: "",
        tone: "neutral",
        size: "sm",
        dot: false,
    },
)
</script>

<template>
    <span :class="['ui-badge', `ui-badge--${tone}`, `ui-badge--${size}`]">
        <i v-if="dot" aria-hidden="true" />
        <slot>{{ label }}</slot>
    </span>
</template>

<style lang="scss" scoped>
.ui-badge {
    display: inline-flex;
    width: fit-content;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid transparent;
    border-radius: 999px;
    font-weight: 800;
    line-height: 1;
    white-space: nowrap;

    &--sm {
        min-height: 24px;
        padding: 0 8px;
        font-size: 10px;
    }

    &--md {
        min-height: 28px;
        padding: 0 10px;
        font-size: 11px;
    }

    &--neutral {
        border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.08);
        background: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.06);
        color: var(--theme-text-muted, rgba(234, 234, 234, 0.64));
    }

    &--info {
        border-color: rgba(158, 179, 254, 0.16);
        background: rgba(158, 179, 254, 0.1);
        color: var(--theme-accent, #cdd6ff);
    }

    &--success {
        border-color: rgba(124, 219, 189, 0.16);
        background: rgba(124, 219, 189, 0.1);
        color: var(--theme-success, #a8e9d1);
    }

    &--warning {
        border-color: rgba(255, 173, 91, 0.18);
        background: rgba(255, 173, 91, 0.1);
        color: var(--theme-warning, #ffc382);
    }

    &--danger {
        border-color: rgba(255, 101, 101, 0.18);
        background: rgba(255, 101, 101, 0.1);
        color: var(--theme-danger, #fca5a5);
    }

    &--purple {
        border-color: rgba(190, 139, 255, 0.18);
        background: rgba(190, 139, 255, 0.1);
        color: var(--theme-purple, #d4afff);
    }

    i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
    }
}
</style>
