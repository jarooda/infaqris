export const useLanguage = () => {
  const { locale, setLocale } = useI18n()
  // Read back on the next visit by plugins/language.ts
  const saved = useCookie('lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })

  const other = computed(() => (locale.value === 'id' ? 'en' : 'id'))

  async function toggle() {
    const next = other.value
    await setLocale(next)
    saved.value = next
  }

  return { other, toggle }
}
