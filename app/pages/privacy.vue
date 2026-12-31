<template>
  <div class="min-h-dvh bg-(--bg-app)">
    <!-- Header -->
    <div class="sticky top-0 z-10 bg-(--surface-card) border-b border-(--border-default)">
      <div class="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        <NuxtLink
          to="/"
          class="p-1.5 rounded-lg text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--surface-hover) transition-colors"
          :title="$t('common.backToMap')"
        >
          <Icon name="material-symbols:arrow-back" class="w-5 h-5" />
        </NuxtLink>
        <div>
          <h1 class="text-base font-bold text-(--text-primary) leading-tight">
            {{ $t('common.privacy') }}
          </h1>
        </div>
        <LanguageToggle class="ml-auto" />
      </div>
    </div>

    <!-- Content -->
    <div
      class="max-w-2xl mx-auto px-4 py-8 space-y-10 text-(length:--text-md) text-(--text-secondary) leading-relaxed"
    >
      <p class="text-xs text-(--text-tertiary)">
        {{ $t('privacyPage.lastUpdated', { date: content.lastUpdated }) }}
      </p>

      <section
        v-for="section in content.sections"
        :key="section.title"
        class="max-w-[62ch] space-y-3"
      >
        <h2 class="text-xl font-semibold text-(--text-primary)">{{ section.title }}</h2>
        <div class="space-y-3" v-html="section.body" />
      </section>
    </div>

    <!-- Footer -->
    <div
      class="max-w-2xl mx-auto px-4 py-6 border-t border-(--border-default) text-xs text-(--text-tertiary) text-center"
    >
      © {{ year }}
      <a
        href="https://jaluwibowo.id"
        target="_blank"
        rel="noopener noreferrer"
        class="hover:text-(--accent) transition-colors"
        >Jalu Wibowo Aji</a
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { PRIVACY } from '~/content/privacy'

const { t, locale } = useI18n()
const { init: initTheme } = useTheme()
const year = new Date().getFullYear()
const content = computed(() => PRIVACY[locale.value])

useSeoMeta({
  title: () => t('seo.privacyTitle'),
  description: () => t('seo.privacyDescription'),
})

onMounted(() => {
  initTheme()
})
</script>
