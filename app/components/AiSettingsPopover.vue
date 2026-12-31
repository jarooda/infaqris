<template>
  <Popover v-if="settings" align="end">
    <template #trigger>
      <Button variant="secondary" size="sm" :title="$t('ai.settingsHint')">
        <span class="inline-block w-2 h-2 mr-1 rounded-full" :class="status.dotClass" />
        AI: {{ status.label }}
      </Button>
    </template>

    <div class="space-y-3 text-xs">
      <div>
        <div class="text-sm font-semibold text-(--text-primary)">
          {{ $t('ai.review', { status: status.label }) }}
        </div>
        <p class="mt-1 text-(--text-secondary)">{{ $t(`ai.modes.${settings.mode}`) }}</p>
      </div>
      <p v-if="settings.error" class="text-(--danger-text)">{{ settings.error }}</p>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <template v-for="[label, value] in rows" :key="label">
          <dt class="text-(--text-tertiary)">{{ label }}</dt>
          <dd class="text-(--text-primary) break-all">{{ value }}</dd>
        </template>
      </dl>
      <p class="text-(--text-tertiary)">
        <i18n-t keypath="ai.configHint" tag="span" scope="global"
          ><template #variable><code>AI_REVIEW_MODE</code></template></i18n-t
        >
      </p>
    </div>
  </Popover>
</template>

<script setup lang="ts">
import type { AiSettings } from '~/types'
import { Popover } from '~/components/ui/popover'
import { Button } from '~/components/ui/button'

const props = defineProps<{ settings?: AiSettings | null }>()

const { t } = useI18n()

const MODES = {
  off: {
    label: 'Off',
    dotClass: 'bg-(--text-disabled)',
  },
  shadow: {
    label: 'Shadow',
    dotClass: 'bg-(--warning)',
  },
  on: {
    label: 'On',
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
    [t('ai.provider'), s.provider || '—'],
    [t('ai.model'), s.model || '—'],
    [t('ai.dailyLimit'), t('ai.dailyLimitValue', { count: s.dailyLimit })],
    [t('ai.approvalEmail'), s.notifyApprovals ? t('ai.enabled') : t('ai.disabled')],
  ]
})
</script>
