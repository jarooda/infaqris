import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/icon', '@nuxtjs/i18n', '@vite-pwa/nuxt', '@nuxt/eslint'],
  i18n: {
    // One URL per page in both languages, so shared /?id= links keep working.
    strategy: 'no_prefix',
    defaultLocale: 'id',
    locales: [
      { code: 'id', language: 'id-ID', name: 'Bahasa Indonesia', file: 'id.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
    ],
    // The choice is restored by app/plugins/language.ts
    detectBrowserLanguage: false,
  },
  devtools: { enabled: true },
  // JLDS components are imported explicitly via their index.ts barrels, so keep
  // them out of Nuxt's component auto-import (avoids duplicate-name warnings).
  components: [{ path: '~/components', ignore: ['**/ui/**'] }],
  css: ['./app/assets/css/main.css'],
  app: {
    head: {
      script: [
        {
          // Runs before the first paint. Keep in step with app/composables/useTheme.ts
          innerHTML: `try{var s=localStorage.getItem('theme');if(s==='dark'||(!s&&matchMedia('(prefers-color-scheme: dark)').matches)){var r=document.documentElement;r.classList.add('dark');r.setAttribute('data-theme','dark')}}catch(e){}`,
        },
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        'html5-qrcode',
        'idb',
        'leaflet', // CJS
        'leaflet.markercluster', // CJS
        'merchant-category-code', // CJS
        'qrcode', // CJS
      ],
    },
  },
  runtimeConfig: {
    googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
    public: {
      googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
      turnstileSiteKey: process.env.TURNSTILE_SITE_KEY ?? '',
      sheetPublicUrl: process.env.GOOGLE_SPREADSHEET_PUBLIC_URL ?? '',
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'InfaQRIS',
      short_name: 'InfaQRIS',
      description: 'Peta crowdsource lokasi QRIS masjid dan mushola di Indonesia',
      lang: 'id',
      theme_color: '#157053',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        {
          src: '/android-chrome-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
        { src: '/infaqris.png', sizes: '800x800', type: 'image/png', purpose: 'any' },
      ],
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest}'],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/infaqris\.jaluwibowo\.id\/api\/locations$/,
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'api-locations',
            expiration: { maxEntries: 1, maxAgeSeconds: 60 * 60 * 24 * 7 },
          },
        },
      ],
    },
    devOptions: {
      enabled: false,
      type: 'module',
    },
  },
})
