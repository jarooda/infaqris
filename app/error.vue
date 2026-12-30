<template>
  <main
    class="min-h-dvh bg-(--bg-app) flex flex-col items-center justify-center gap-4 p-6 text-center"
  >
    <img src="/android-chrome-192x192.png" alt="InfaQRIS" class="w-16 h-16 rounded-2xl" />
    <h1 class="text-xl font-bold text-(--text-primary)">{{ title }}</h1>
    <p class="text-sm text-(--text-secondary) max-w-xs">
      {{ notFound ? $t('errorPage.notFoundDescription') : $t('errorPage.description') }}
    </p>
    <Button variant="primary" @click="clearError({ redirect: '/' })">
      {{ $t('common.backToMap') }}
    </Button>
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { Button } from '~/components/ui/button'

const props = defineProps<{ error: NuxtError }>()

const { t, locale } = useI18n()
const { init: initTheme } = useTheme()
const notFound = computed(() => props.error.statusCode === 404)
const title = computed(() => t(notFound.value ? 'errorPage.notFoundTitle' : 'errorPage.title'))

useHead({ title: () => `${title.value} — InfaQRIS`, htmlAttrs: { lang: () => locale.value } })
onMounted(() => initTheme())
</script>
