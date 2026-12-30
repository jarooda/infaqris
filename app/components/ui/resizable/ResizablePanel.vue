<script setup lang="ts">
import { inject, computed, ref, onMounted, onBeforeUnmount, type CSSProperties } from 'vue'
import type { ResizableCtx, ResizablePanelEntry } from './Resizable.vue'

const props = withDefaults(defineProps<{ defaultSize?: number; minSize?: number }>(), {
  defaultSize: undefined,
  minSize: undefined,
})

const ctx = inject<ResizableCtx>('jlResizable')!
const el = ref<HTMLElement | null>(null)
const entry: ResizablePanelEntry = { defaultSize: props.defaultSize, minSize: props.minSize }
ctx.panels.value = [...ctx.panels.value, entry]
onMounted(() => {
  entry.el = el.value
  // A panel added later registers last, wherever it sits, so put the list in DOM order.
  ctx.panels.value = [...ctx.panels.value].sort((a, b) =>
    a.el && b.el && a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1,
  )
})
onBeforeUnmount(() => {
  ctx.panels.value = ctx.panels.value.filter((p) => p !== entry)
})

const index = computed(() => ctx.panels.value.indexOf(entry))
const size = computed(() => ctx.sizes.value[index.value] ?? 100 / ctx.panels.value.length)
const panelStyle = computed<CSSProperties>(() => ({
  flexBasis: `${size.value}%`,
  flexGrow: 0,
  flexShrink: 1,
}))
const isLast = computed(() => index.value >= ctx.panels.value.length - 1)
</script>

<template>
  <div ref="el" class="jl-resizable__panel" :style="panelStyle"><slot /></div>
  <div
    v-if="!isLast"
    class="jl-resizable__handle"
    role="separator"
    tabindex="0"
    :aria-orientation="ctx.horizontal.value ? 'vertical' : 'horizontal'"
    :aria-valuenow="Math.round(size)"
    @pointerdown="ctx.startDrag($event, index)"
    @pointermove="ctx.onMove($event)"
    @pointerup="ctx.endDrag($event)"
    @pointercancel="ctx.endDrag($event)"
    @keydown="ctx.onKey($event, index)"
  >
    <span class="jl-resizable__grip"><span /><span /><span /></span>
  </div>
</template>
