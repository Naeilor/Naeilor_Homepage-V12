export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content', '@nuxt/image', '@nuxtjs/sitemap', '@nuxtjs/robots', 'nuxt-schema-org'],
  site: { url: process.env.NUXT_PUBLIC_SITE_URL ?? 'https://mkroke.github.io', name: 'NAEILOR', defaultLocale: 'de' },
  css: ['~/assets/css/tokens.css', '~/assets/css/base.css', '~/assets/css/motion.css', '~/assets/css/hero.css'],
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL ?? '/',
    head: {
      htmlAttrs: { lang: 'de' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: (process.env.NUXT_APP_BASE_URL ?? '/') + 'favicon.svg' }],
      script: [{ innerHTML: "document.documentElement.classList.add('js')", tagPosition: 'head' }],
    },
  },
  runtimeConfig: {
    public: {
      indexable: false,
      siteUrl: 'https://mkroke.github.io',
      testPages: false,
    },
  },
  robots: { robotsTxt: (process.env.NUXT_APP_BASE_URL ?? '/') === '/' },
  image: { format: ['webp', 'jpeg'] },
  nitro: {
    prerender: {
      autoSubfolderIndex: false,
      crawlLinks: true,
      routes: ['/', '/shop', '/404.html'],
    },
  },
})
