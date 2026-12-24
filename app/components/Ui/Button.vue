<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router"

type UiButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "text"
type UiButtonSize = "sm" | "md" | "lg"

const props = withDefaults(
    defineProps<{
        label?: string
        type?: "button" | "submit" | "reset"
        variant?: UiButtonVariant
        size?: UiButtonSize
        disabled?: boolean
        loading?: boolean
        block?: boolean
        iconOnly?: boolean
        to?: RouteLocationRaw
        href?: string
        target?: string
        rel?: string
    }>(),
    {
        label: "",
        type: "button",
        variant: "secondary",
        size: "md",
        disabled: false,
        loading: false,
        block: false,
        iconOnly: false,
        to: undefined,
        href: undefined,
        target: undefined,
        rel: undefined,
    },
)

const emit = defineEmits<{
    (e: "click", event: MouseEvent): void
}>()
const nuxtLinkComponent = resolveComponent("NuxtLink")
const componentType = computed(() => (props.to ? nuxtLinkComponent : props.href ? "a" : "button"))
const isLink = computed(() => Boolean(props.to || props.href))

const onClick = (event: MouseEvent) => {
    if (props.disabled || props.loading) {
        event.preventDefault()
        event.stopPropagation()
        return
    }
    emit("click", event)
}
</script>

<template>
    <component
        :is="componentType"
        :type="isLink ? undefined : type"
        :disabled="isLink ? undefined : disabled || loading"
        :to="to"
        :href="href"
        :target="target"
        :rel="rel"
        :aria-disabled="isLink && (disabled || loading) ? 'true' : undefined"
        :tabindex="isLink && (disabled || loading) ? -1 : undefined"
        :aria-busy="loading || undefined"
        :class="[
            'ui-button',
            `ui-button--${variant}`,
            `ui-button--${size}`,
            {
                'ui-button--block': block,
                'ui-button--icon-only': iconOnly,
                'ui-button--loading': loading,
            },
        ]"
        @click="onClick"
    >
        <span v-if="loading" class="ui-button__spinner" aria-hidden="true" />
        <span v-if="$slots.leading" class="ui-button__icon" aria-hidden="true">
            <slot name="leading" />
        </span>
        <span v-if="$slots.default || label" class="ui-button__label">
            <slot>{{ label }}</slot>
        </span>
        <span v-if="$slots.trailing" class="ui-button__icon" aria-hidden="true">
            <slot name="trailing" />
        </span>
    </component>
</template>

<style lang="scss" scoped>
.ui-button {
    position: relative;
    display: inline-flex;
    width: fit-content;
    max-width: 100%;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid transparent;
    border-radius: 12px;
    padding: 0 14px;
    color: $white;
    cursor: pointer;
    font: inherit;
    font-weight: 800;
    line-height: 1;
    text-decoration: none;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
    transition:
        border-color 0.18s ease,
        background-color 0.18s ease,
        color 0.18s ease,
        box-shadow 0.18s ease,
        transform 0.18s ease,
        opacity 0.18s ease;

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(158, 179, 254, 0.2);
    }

    &:active:not(:disabled) {
        transform: translateY(1px);
    }

    &:disabled {
        cursor: not-allowed;
        opacity: 0.48;
    }

    &--sm {
        min-height: 34px;
        border-radius: 10px;
        padding-inline: 11px;
        font-size: 12px;
    }

    &--md {
        min-height: 42px;
        font-size: 14px;
    }

    &--lg {
        min-height: 48px;
        border-radius: 14px;
        padding-inline: 18px;
        font-size: 15px;
    }

    &--primary {
        color: var(--theme-on-accent);
        background: var(--theme-button-primary, #3d67fd);
        border-color: var(--theme-button-primary-border, transparent);

        &:hover:not(:disabled) {
            background: var(--theme-button-primary-hover, #5277ff);
            box-shadow: var(--theme-button-primary-shadow, 0 8px 24px rgba(61, 103, 253, 0.24));
        }
    }

    &--secondary {
        border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.16);
        background: transparent;
        color: var(--theme-text, rgba(234, 234, 234, 0.9));

        &:hover:not(:disabled) {
            border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.34);
            background: transparent;
            color: $white;
        }
    }

    &--ghost {
        border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.12);
        background: transparent;
        color: var(--theme-text-secondary, rgba(234, 234, 234, 0.78));

        &:hover:not(:disabled) {
            border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.28);
            background: transparent;
            color: $white;
        }
    }

    &--danger {
        border-color: rgba(255, 101, 101, 0.42);
        background: transparent;
        color: var(--theme-danger, #fca5a5);

        &:hover:not(:disabled) {
            border-color: rgba(255, 101, 101, 0.68);
            background: transparent;
            color: var(--theme-danger, #fecaca);
        }
    }

    &--text {
        min-height: auto;
        border: 0;
        border-radius: 8px;
        padding: 5px 7px;
        background: transparent;
        color: $blue-300;

        &:hover:not(:disabled) {
            background: rgba(158, 179, 254, 0.08);
            color: var(--theme-accent, #c7d3ff);
        }
    }

    &--block {
        width: 100%;
    }

    &--icon-only {
        width: 42px;
        padding: 0;

        &.ui-button--sm {
            width: 34px;
        }

        &.ui-button--lg {
            width: 48px;
        }
    }

    &__label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__icon {
        display: inline-grid;
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        place-items: center;

        :deep(svg) {
            width: 100%;
            height: 100%;
        }
    }

    &__spinner {
        width: 14px;
        height: 14px;
        flex: 0 0 auto;
        border: 2px solid currentColor;
        border-right-color: transparent;
        border-radius: 50%;
        animation: ui-button-spin 0.75s linear infinite;
    }
}

@keyframes ui-button-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .ui-button {
        transition: none;

        &__spinner {
            animation-duration: 1.5s;
        }
    }
}
</style>
