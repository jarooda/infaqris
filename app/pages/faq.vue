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
          <h1 class="text-base font-bold text-(--text-primary) leading-tight">FAQ</h1>
          <p class="text-xs text-(--text-tertiary)">
            {{ $t('faq.subtitle') }}
          </p>
        </div>
        <LanguageToggle class="ml-auto" />
      </div>
    </div>

    <!-- Accordion -->
    <div class="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <section v-for="group in groups" :key="group.title.id" class="space-y-2">
        <h2 class="text-lg font-semibold text-(--text-primary)">{{ group.title[locale] }}</h2>
        <Collapsible
          v-for="item in group.items"
          :id="item.id"
          :key="item.id"
          variant="bordered"
          class="scroll-mt-16"
          :open="activeId === item.id"
          @update:open="toggle(item.id)"
        >
          <template #trigger>
            <span class="text-sm font-semibold text-(--text-primary)">{{
              item.question[locale]
            }}</span>
          </template>
          <div
            class="faq-answer text-sm text-(--text-secondary) leading-relaxed"
            v-html="item.answer[locale]"
          />
        </Collapsible>
      </section>
    </div>

    <!-- Footer -->
    <div
      class="max-w-2xl mx-auto px-4 py-6 border-t border-(--border-default) text-xs text-(--text-tertiary) text-center space-y-1"
    >
      <div>
        <NuxtLink to="/privacy" class="hover:text-(--accent) transition-colors">{{
          $t('common.privacy')
        }}</NuxtLink>
      </div>
      <div>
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
  </div>
</template>

<script setup lang="ts">
import { Collapsible } from '~/components/ui/collapsible'
import { FAQ_GROUPS, getFaqs } from '~/content/faq'

const { t, locale } = useI18n()
const { init: initTheme } = useTheme()
const route = useRoute()
const year = new Date().getFullYear()
const sheetUrl = useRuntimeConfig().public.sheetPublicUrl as string

const activeId = ref<string | null>(null)

const faqs = getFaqs(sheetUrl)
const groups = FAQ_GROUPS.map(({ title, ids }) => ({
  title,
  items: ids.flatMap((id) => faqs.filter((faq) => faq.id === id)),
}))

function toggle(id: string) {
  if (activeId.value === id) {
    activeId.value = null
    history.replaceState(null, '', location.pathname)
  } else {
    activeId.value = id
    history.replaceState(null, '', `${location.pathname}#${id}`)
  }
}

useSeoMeta({
  title: () => t('seo.faqTitle'),
  description: () => t('seo.faqDescription'),
})

onMounted(() => {
  initTheme()
  const hash = route.hash.slice(1)
  if (hash) {
    activeId.value = hash
    nextTick(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
})
</script>

<style scoped>
.faq-answer :deep(a) {
  color: var(--accent);
  text-decoration: none;
}
.faq-answer :deep(a:hover) {
  text-decoration: underline;
}
</style>
