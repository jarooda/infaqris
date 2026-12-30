const ACRONYMS = new Set([
  'DKI',
  'DSI',
  'IPB',
  'ITS',
  'NU',
  'QRIS',
  'TNI',
  'UGM',
  'UI',
  'UII',
  'UIN',
])

/** "MASJID AL-HUDA" → "Masjid Al-Huda". Text that already has lowercase letters is kept. */
export function titleCase(text: string): string {
  if (text !== text.toUpperCase()) return text
  return text.replace(/[\p{L}']+/gu, (word) =>
    // No vowels (DKM, KH) or a Roman numeral: keep the capitals.
    ACRONYMS.has(word) || !/[AEIOU]/.test(word) || /^[IVX]+$/.test(word)
      ? word
      : word.charAt(0) + word.slice(1).toLowerCase(),
  )
}
