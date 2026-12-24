<script setup lang="ts">

export interface UiTabItem {
    value: string | number
    label: string
    description?: string
    panelId?: string
    disabled?: boolean
    count?: number | string | null
}

const props = withDefaults(
    defineProps<{
        modelValue: string | number
        items: UiTabItem[]
        id?: string
        size?: "sm" | "md"
        ariaLabel?: string
        stretch?: boolean
    }>(),
    {
        size: "md",
        id: undefined,
        get ariaLabel() { return 'Разделы' },
        stretch: false,
    },
)

const emit = defineEmits<{
    (e: "update:modelValue", value: string | number): void
}>()
const rootRef = ref<HTMLDivElement | null>(null)
const fallbackId = `ui-tabs-${useId()}`
const rootId = computed(() => props.id || fallbackId)

const select = (item: UiTabItem) => {
    if (item.disabled || item.value === props.modelValue) return
    emit("update:modelValue", item.value)
}

const onKeydown = (event: KeyboardEvent, currentIndex: number) => {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    let nextIndex = currentIndex

    if (event.key === "Home") nextIndex = 0
    else if (event.key === "End") nextIndex = props.items.length - 1
    else if (direction) nextIndex = (currentIndex + direction + props.items.length) % props.items.length
    else return

    event.preventDefault()
    while (props.items[nextIndex]?.disabled && nextIndex !== currentIndex) {
        nextIndex = (nextIndex + (direction || 1) + props.items.length) % props.items.length
    }

    const nextItem = props.items[nextIndex]
    if (!nextItem || nextItem.disabled) return
    select(nextItem)
    nextTick(() => rootRef.value?.querySelectorAll<HTMLElement>("[role='tab']")[nextIndex]?.focus())
}
</script>

<template>
    <div
        ref="rootRef"
        :id="rootId"
        :class="['ui-tabs', `ui-tabs--${size}`, { 'ui-tabs--stretch': stretch }]"
        role="tablist"
        :aria-label="ariaLabel"
    >
        <button
            v-for="(item, index) in items"
            :key="item.value"
            type="button"
            class="ui-tabs__item"
            :class="{ 'ui-tabs__item--active': item.value === modelValue }"
            role="tab"
            :id="`${rootId}-tab-${index}`"
            :aria-controls="item.panelId"
            :aria-selected="item.value === modelValue"
            :tabindex="item.value === modelValue ? 0 : -1"
            :disabled="item.disabled"
            @click="select(item)"
            @keydown="onKeydown($event, index)"
        >
            <slot name="item" :item="item" :active="item.value === modelValue">
                <span class="ui-tabs__copy">
                    <span>{{ item.label }}</span>
                    <small v-if="item.description">{{ item.description }}</small>
                </span>
                <span v-if="item.count !== null && item.count !== undefined" class="ui-tabs__count">{{ item.count }}</span>
            </slot>
        </button>
    </div>
</template>

<style lang="scss" scoped>
.ui-tabs {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 4px;
    border: 1px solid rgba(var(--theme-ink-rgb, 234, 234, 234), 0.09);
    border-radius: 14px;
    padding: 4px;
    background: var(--theme-surface-inset, rgba(18, 18, 18, 0.44));
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }

    &--stretch {
        display: flex;
        width: 100%;

        .ui-tabs__item {
            flex: 1 1 0;
        }
    }

    &--sm .ui-tabs__item {
        min-height: 32px;
        padding-inline: 10px;
        font-size: 12px;
    }

    &__item {
        display: inline-flex;
        min-height: 38px;
        align-items: center;
        justify-content: center;
        gap: 7px;
        border: 0;
        border-radius: 10px;
        padding: 0 14px;
        background: transparent;
        color: var(--theme-text-muted, rgba(234, 234, 234, 0.56));
        cursor: pointer;
        font: inherit;
        font-size: 13px;
        font-weight: 800;
        white-space: nowrap;
        transition:
            background-color 0.18s ease,
            color 0.18s ease,
            box-shadow 0.18s ease;

        &:hover:not(:disabled):not(&--active) {
            background: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.05);
            color: var(--theme-text-secondary, rgba(234, 234, 234, 0.84));
        }

        &:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(158, 179, 254, 0.16);
        }

        &:disabled {
            cursor: not-allowed;
            opacity: 0.44;
        }

        &--active {
            background: rgba(158, 179, 254, 0.14);
            color: $blue-300;
        }

        small {
            color: var(--theme-text-muted, rgba(234, 234, 234, 0.44));
            font-size: 10px;
            font-weight: 600;
        }
    }

    &__copy {
        display: inline-flex;
        min-width: 0;
        flex-direction: column;
        gap: 2px;
        text-align: left;
    }

    &__count {
        display: inline-flex;
        min-width: 20px;
        height: 20px;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        padding: 0 6px;
        background: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.08);
        color: inherit !important;
        font-size: 10px;
    }
}
</style>
