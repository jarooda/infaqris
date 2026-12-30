<template>
  <IconButton size="sm" :title="$t('language.switch')" @click="toggle">
    <span class="text-xs font-semibold uppercase">{{ other }}</span>
  </IconButton>
</template>

<script setup lang="ts">
import { IconButton } from '~/components/ui/icon-button'

const { other, toggle } = useLanguage()
</script>
