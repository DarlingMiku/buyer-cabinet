import { onBeforeUnmount, watch, type Ref } from "vue"

let activeLocks = 0
let previousOverflow = ""

const lockBody = () => {
    if (!import.meta.client) return

    if (activeLocks === 0) {
        previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
    }

    activeLocks += 1
}

const unlockBody = () => {
    if (!import.meta.client || activeLocks === 0) return

    activeLocks -= 1
    if (activeLocks === 0) {
        document.body.style.overflow = previousOverflow
        previousOverflow = ""
    }
}

export const useBodyScrollLock = (active: Ref<boolean>) => {
    let ownsLock = false

    watch(
        active,
        (isActive) => {
            if (isActive && !ownsLock) {
                lockBody()
                ownsLock = true
            } else if (!isActive && ownsLock) {
                unlockBody()
                ownsLock = false
            }
        },
        { immediate: true },
    )

    onBeforeUnmount(() => {
        if (!ownsLock) return
        unlockBody()
        ownsLock = false
    })
}
