<script setup lang="ts">

const props = withDefaults(
    defineProps<{
        title?: string
        description?: string
        modelValue: boolean
        width?: string
        height?: string
        padding?: string
        align?: "start" | "center"
        closeOnBackdrop?: boolean
        closeOnEscape?: boolean
        closeDisabled?: boolean
        showClose?: boolean
    }>(),
    {
        title: undefined,
        description: undefined,
        width: "min(720px, 100%)",
        height: undefined,
        padding: "26px",
        align: "start",
        closeOnBackdrop: true,
        closeOnEscape: true,
        closeDisabled: false,
        showClose: true,
    },
)

const emit = defineEmits<{
    (e: "update:modelValue", value: boolean): void
}>()

const surfaceRef = ref<HTMLElement | null>(null)
const closeRef = ref<HTMLButtonElement | null>(null)
const previouslyFocused = ref<HTMLElement | null>(null)
const isOpen = computed(() => props.modelValue)
const titleId = `ui-modal-title-${useId()}`

useBodyScrollLock(isOpen)

const close = () => {
    if (props.closeDisabled) return
    emit("update:modelValue", false)
}

const focusModal = () => {
    if (!props.modelValue || !surfaceRef.value || surfaceRef.value.contains(document.activeElement)) return
    ;(closeRef.value || surfaceRef.value).focus()
}
onMounted(focusModal)

const focusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
].join(",")

const onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && props.closeOnEscape) {
        event.preventDefault()
        close()
        return
    }

    if (event.key !== "Tab" || !surfaceRef.value) return

    const focusable = Array.from(surfaceRef.value.querySelectorAll<HTMLElement>(focusableSelector))
    if (focusable.length === 0) {
        event.preventDefault()
        surfaceRef.value.focus()
        return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
    }
}

let backdropPress: { id: number; x: number; y: number } | null = null
let backdropClickAllowed = false
const resetBackdropPress = () => { backdropPress = null; backdropClickAllowed = false }
const onBackdropPointerDown = (event: PointerEvent) => {
    resetBackdropPress()
    if (event.isPrimary && event.button === 0 && event.target === event.currentTarget) {
        backdropPress = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
}
const onBackdropPointerUp = (event: PointerEvent) => {
    const press = backdropPress
    backdropPress = null
    backdropClickAllowed = Boolean(press && press.id === event.pointerId
        && event.target === event.currentTarget
        && Math.hypot(event.clientX - press.x, event.clientY - press.y) <= 6)
}
const onBackdropClick = () => {
    const allowed = backdropClickAllowed
    resetBackdropPress()
    if (allowed && props.closeOnBackdrop) close()
}

watch(
    () => props.modelValue,
    async (open) => {
        resetBackdropPress()
        if (!import.meta.client) return

        if (open) {
            previouslyFocused.value = document.activeElement as HTMLElement | null
            await nextTick()
            focusModal()
        } else {
            previouslyFocused.value?.focus?.()
            previouslyFocused.value = null
        }
    },
    { immediate: true },
)
</script>

<template>
    <Teleport to="body">
        <Transition name="modal-fade">
            <div
                v-if="modelValue"
                class="ui-modal"
                :class="`ui-modal--${align}`"
                role="presentation"
                @pointerdown.capture="onBackdropPointerDown"
                @pointerup.capture="onBackdropPointerUp"
                @pointercancel.capture="resetBackdropPress"
                @click.self="onBackdropClick"
                @keydown="onKeydown"
            >
                <section
                    ref="surfaceRef"
                    class="ui-modal-surface"
                    :class="{ 'ui-modal-surface--fixed-height': Boolean(height) }"
                    role="dialog"
                    aria-modal="true"
                    :aria-label="!title ? 'Диалог' : undefined"
                    :aria-labelledby="title ? titleId : undefined"
                    :style="{ '--modal-width': width, '--modal-height': height, '--modal-padding': padding }"
                    tabindex="-1"
                >
                    <header v-if="$slots.header || title || description" class="ui-modal-header">
                        <slot name="header">
                            <h2 v-if="title" :id="titleId" class="ui-modal-title">{{ title }}</h2>
                            <p v-if="description" class="ui-modal-description">{{ description }}</p>
                        </slot>
                    </header>

                    <button
                        v-if="showClose"
                        ref="closeRef"
                        class="ui-modal-close"
                        type="button"
                        :aria-label="'Закрыть'"
                        :disabled="closeDisabled"
                        @click="close"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                    </button>

                    <div class="ui-modal-body">
                        <slot />
                    </div>

                    <footer v-if="$slots.footer" class="ui-modal-footer">
                        <slot name="footer" />
                    </footer>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<style lang="scss" scoped>
.ui-modal {
    position: fixed;
    z-index: 1002;
    inset: 0;
    display: flex;
    justify-content: center;
    padding: 50px 24px;
    background: var(--theme-backdrop, rgba(10, 10, 10, 0.72));
    backdrop-filter: blur(8px);
    overflow: auto;

    &--start {
        align-items: flex-start;
    }

    &--center {
        align-items: safe center;
    }
}

.ui-modal-surface {
    position: relative;
    width: var(--modal-width);
    max-width: 100%;
    box-sizing: border-box;
    border: 1px solid rgba(var(--theme-ink-rgb, 234, 234, 234), 0.11);
    border-radius: 24px;
    padding: var(--modal-padding);
    background: var(--theme-surface, #242424);
    box-shadow: var(--theme-dialog-shadow, 0 28px 80px rgba(0, 0, 0, 0.42));
    color: $white;

    &:focus {
        outline: none;
    }
}

.ui-modal-surface--fixed-height {
    height: var(--modal-height);
    display: flex;
    flex-direction: column;
    .ui-modal-header { flex: 0 0 auto; }
    .ui-modal-body { flex: 1; min-height: 0; }
}

.ui-modal-header {
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-bottom: 18px;
    padding-right: 38px;
}

.ui-modal-title,
.ui-modal-description {
    margin: 0;
}

.ui-modal-title {
    color: $white;
    font-size: 26px;
    line-height: 1.15;
}

.ui-modal-description {
    color: var(--theme-text-muted, rgba(234, 234, 234, 0.5));
    font-size: 13px;
    line-height: 1.5;
}

.ui-modal-close {
    position: absolute;
    top: 17px;
    right: 17px;
    display: grid;
    width: 36px;
    height: 36px;
    place-items: center;
    border: 1px solid transparent;
    border-radius: 10px;
    background: transparent;
    color: var(--theme-text-muted, rgba(234, 234, 234, 0.5));
    cursor: pointer;
    transition:
        border-color 0.18s ease,
        background-color 0.18s ease,
        color 0.18s ease;

    svg {
        width: 18px;
        height: 18px;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-width: 1.8;
    }

    &:hover:not(:disabled),
    &:focus-visible {
        outline: none;
        border-color: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.12);
        background: rgba(var(--theme-ink-rgb, 234, 234, 234), 0.06);
        color: $white;
    }

    &:disabled {
        cursor: not-allowed;
        opacity: 0.4;
    }
}

.ui-modal-body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 14px;
}

.ui-modal-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 1px solid rgba(var(--theme-ink-rgb, 234, 234, 234), 0.08);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
    transition: opacity 0.2s ease;
}

.modal-fade-enter-active .ui-modal-surface,
.modal-fade-leave-active .ui-modal-surface {
    transition:
        opacity 0.2s ease,
        transform 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
    opacity: 0;
}

.modal-fade-enter-from .ui-modal-surface,
.modal-fade-leave-to .ui-modal-surface {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
}

@media (max-width: 640px) {
    .ui-modal {
        align-items: flex-start;
        padding: 16px 10px;
    }

    .ui-modal-surface {
        margin-top: auto;
        border-radius: 20px;
    }

    .ui-modal-footer {
        align-items: stretch;
        flex-direction: column-reverse;

        :deep(.ui-button) {
            width: 100%;
        }
    }
}

@media (prefers-reduced-motion: reduce) {
    .modal-fade-enter-active,
    .modal-fade-leave-active,
    .modal-fade-enter-active .ui-modal-surface,
    .modal-fade-leave-active .ui-modal-surface {
        transition: none;
    }
}
</style>
