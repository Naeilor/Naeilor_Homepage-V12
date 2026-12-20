export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content', '@nuxt/image', '@nuxtjs/sitemap', '@nuxtjs/robots', 'nuxt-schema-org'],
  site: { url: process.env.NUXT_PUBLIC_SITE_URL ?? 'https://naeilor.github.io', name: 'NAEILOR', defaultLocale: 'de', indexable: process.env.NUXT_PUBLIC_INDEXABLE === 'true' },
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
      siteUrl: 'https://naeilor.github.io',
      testPages: false,
    },
  },
  robots: { robotsTxt: (process.env.NUXT_APP_BASE_URL ?? '/') === '/' },
  sitemap: { enabled: process.env.NUXT_PUBLIC_INDEXABLE === 'true', exclude: ['/shop', '/404'] },
  image: { format: ['webp', 'jpeg'] },
  nitro: {
    ...(process.env.OUTPUT_DIR ? { output: { dir: process.env.OUTPUT_DIR, publicDir: process.env.OUTPUT_DIR + '/public', serverDir: process.env.OUTPUT_DIR + '/server' } } : {}),
    prerender: {
      autoSubfolderIndex: false,
      crawlLinks: true,
      routes: ['/', '/shop', '/404.html', '/llms.txt'],
    },
  },
})
