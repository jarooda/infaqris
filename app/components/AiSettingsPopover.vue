<template>
  <Popover v-if="settings" align="end">
    <template #trigger>
      <Button variant="secondary" size="sm" title="Pengaturan review AI">
        <span class="inline-block w-2 h-2 mr-1 rounded-full" :class="status.dotClass" />
        AI: {{ status.label }}
      </Button>
    </template>

    <div class="space-y-3 text-xs">
      <div>
        <div class="text-sm font-semibold text-(--text-primary)">Review AI: {{ status.label }}</div>
        <p class="mt-1 text-(--text-secondary)">{{ status.description }}</p>
      </div>
      <p v-if="settings.error" class="text-(--danger-text)">{{ settings.error }}</p>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <template v-for="[label, value] in rows" :key="label">
          <dt class="text-(--text-tertiary)">{{ label }}</dt>
          <dd class="text-(--text-primary) break-all">{{ value }}</dd>
        </template>
      </dl>
      <p class="text-(--text-tertiary)">
        Diatur lewat environment variable (mis. <code>AI_REVIEW_MODE</code>), lalu deploy ulang.
      </p>
    </div>
  </Popover>
</template>

<script setup lang="ts">
import type { AiSettings } from '~/types'
import { Popover } from '~/components/ui/popover'
import { Button } from '~/components/ui/button'

const props = defineProps<{ settings?: AiSettings | null }>()

const MODES = {
  off: {
    label: 'Off',
    description: 'AI tidak dipakai. Semua submission menunggu persetujuan admin.',
    dotClass: 'bg-(--text-disabled)',
  },
  shadow: {
    label: 'Shadow',
    description: 'AI hanya mencatat pendapatnya. Semua submission tetap menunggu admin.',
    dotClass: 'bg-(--warning)',
  },
  on: {
    label: 'On',
    description: 'Submission yang lolos semua pemeriksaan langsung tampil di peta.',
    dotClass: 'bg-(--success)',
  },
}

const status = computed(() => {
  const mode = MODES[props.settings?.mode ?? 'off']
  // A broken config only matters when the AI is meant to run.
  return props.settings?.error && props.settings.mode !== 'off'
    ? { ...mode, label: `${mode.label} (error)`, dotClass: 'bg-(--danger)' }
    : mode
})

const rows = computed(() => {
  const s = props.settings
  if (!s) return []
  return [
    ['Provider', s.provider || '—'],
    ['Model', s.model || '—'],
    ['Batas otomatis', `${s.dailyLimit} per kontributor / 24 jam`],
    ['Email persetujuan AI', s.notifyApprovals ? 'Aktif' : 'Nonaktif'],
  ]
})
</script>
