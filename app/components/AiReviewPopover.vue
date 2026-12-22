<template>
  <Popover align="end">
    <template #trigger>
      <button
        type="button"
        class="mt-1 inline-flex items-center gap-1 text-xs text-(--text-tertiary) hover:text-(--text-primary) hover:underline cursor-pointer"
        title="Lihat alasan AI"
      >
        <Icon :name="summary.icon" class="w-3.5 h-3.5 shrink-0" :class="summary.iconClass" />
        AI: {{ summary.label }}
      </button>
    </template>

    <div class="space-y-3 text-left whitespace-normal">
      <div class="text-sm font-semibold text-(--text-primary)">Hasil review AI</div>
      <ul class="space-y-2">
        <li v-for="(line, i) in lines" :key="i" class="flex items-start gap-2 text-xs">
          <Icon :name="line.icon" class="w-4 h-4 shrink-0" :class="line.iconClass" />
          <span class="text-(--text-secondary)">{{ line.text }}</span>
        </li>
      </ul>
      <div v-if="model" class="text-xs text-(--text-tertiary)">Model: {{ model }}</div>
    </div>
  </Popover>
</template>

<script setup lang="ts">
import { Popover } from '~/components/ui/popover'

const props = defineProps<{ decision: string; reasons: string; model: string }>()

const PASS = { icon: 'material-symbols:check-circle-outline', iconClass: 'text-(--success)' }
const FAIL = { icon: 'material-symbols:cancel-outline', iconClass: 'text-(--danger)' }
const UNSURE = { icon: 'material-symbols:help-outline', iconClass: 'text-(--warning)' }

const summary = computed(() =>
  props.decision === 'approve' ? { ...PASS, label: 'setuju' } : { ...UNSURE, label: 'cek manual' },
)

// AI checks start with ✓, ✗ or ? (see server/utils/aiClient.ts). Lines without a mark
// are failed rules or errors, which stopped the review before the AI was asked.
const lines = computed(() =>
  props.reasons
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const style = { '✓': PASS, '✗': FAIL, '?': UNSURE }[line[0]!]
      return style ? { ...style, text: line.slice(1).trim() } : { ...FAIL, text: line }
    }),
)
</script>
