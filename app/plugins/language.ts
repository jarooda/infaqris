// Restores the language picked with the switch. Browser detection is off on purpose:
// Indonesian is the default even for phones set to English.
export default defineNuxtPlugin(async (nuxtApp) => {
  const { locale, setLocale } = useNuxtApp().$i18n
  const saved = useCookie('lang').value
  if ((saved !== 'id' && saved !== 'en') || saved === locale.value) return

  // The service worker can serve a page rendered in the other language, so switch only
  // after hydration to keep the first client render equal to the HTML.
  if (import.meta.client && nuxtApp.isHydrating) {
    nuxtApp.hook('app:mounted', () => setLocale(saved))
    return
  }
  await setLocale(saved)
})
