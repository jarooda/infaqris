<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'

const props = defineProps<{
  /** Fixed column count. Omit for a responsive auto-fit grid. */
  columns?: number
}>()

const style = computed(() =>
  props.columns
    ? ({ '--_cols': `repeat(${props.columns}, minmax(0, 1fr))` } as CSSProperties)
    : undefined,
)
</script>

<template>
  <div class="jl-stat-group" :style="style">
    <slot />
  </div>
</template>
