<script setup lang="ts">
import { ref, computed, watch, nextTick, provide } from 'vue'
import { useAnchoredPopup } from '../anchored-popup'

const props = withDefaults(defineProps<{ align?: 'start' | 'end'; side?: 'bottom' | 'top' }>(), {
  align: 'start',
  side: 'bottom',
})

const open = ref(false)

// The menu is teleported to <body> so a clipping ancestor (a Card's overflow: hidden,
// a scrolling table wrapper) can't crop it, and anchored to the trigger instead.
const { anchorRef, popupRef: panel } = useAnchoredPopup({
  open,
  side: props.side,
  align: props.align,
  gap: 8,
  onDismiss: () => close(),
})
const close = () => (open.value = false)
const toggle = () => (open.value = !open.value)
provide('jlMenu', { close })

/** Roving arrow-key navigation across the menu's items. */
function onPanelKey(e: KeyboardEvent) {
  if (!panel.value) return
  const items = Array.from(panel.value.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter(
    (el) => el.getAttribute('aria-disabled') !== 'true',
  )
  if (!items.length) return
  const i = items.indexOf(document.activeElement as HTMLElement)
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    items[(i + 1) % items.length]?.focus()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    items[(i - 1 + items.length) % items.length]?.focus()
  } else if (e.key === 'Home') {
    e.preventDefault()
    items[0]?.focus()
  } else if (e.key === 'End') {
    e.preventDefault()
    items[items.length - 1]?.focus()
  }
}
watch(open, (v) => {
  if (!v) return
  nextTick(() => {
    const first = panel.value?.querySelector<HTMLElement>(
      '[role^="menuitem"]:not([aria-disabled="true"])',
    )
    first?.focus()
  })
})

const origin = computed(
  () => `${props.side === 'top' ? 'bottom' : 'top'} ${props.align === 'end' ? 'right' : 'left'}`,
)
</script>

<template>
  <span ref="anchorRef" class="jl-menu">
    <span :aria-haspopup="'menu'" :aria-expanded="open" @click="toggle">
      <slot name="trigger" />
    </span>
    <Teleport to="body">
      <div
        v-if="open"
        ref="panel"
        class="jl-menu__pop"
        role="menu"
        :data-side="side"
        :data-align="align"
        :style="{ '--_origin': origin }"
        @keydown="onPanelKey"
      >
        <slot />
      </div>
    </Teleport>
  </span>
</template>
