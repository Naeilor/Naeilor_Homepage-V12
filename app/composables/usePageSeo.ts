export type PageSeo = { title: string; description: string; path: string; image?: string; noindex?: boolean; fullTitle?: boolean }

/** Absolute Adresse einer Seite oder Datei: Seiten-Domain + Basis-Pfad + Pfad. */
export function useAbsoluteUrl() {
  const config = useRuntimeConfig()
  const base = config.app.baseURL.replace(/\/$/, '')
  return (path: string) => `${config.public.siteUrl}${base}${path === '/' ? '/' : path}`
}

export function usePageSeo(input: PageSeo) {
  const abs = useAbsoluteUrl()
  const title = input.fullTitle ? input.title : `${input.title} | NAEILOR`
  const image = abs(input.image ?? '/og/default.png')
  useSeoMeta({
    title,
    description: input.description,
    ogTitle: title,
    ogDescription: input.description,
    ogImage: image,
    ogType: 'website',
    ogLocale: 'de_DE',
    ogSiteName: 'NAEILOR',
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: input.description,
    twitterImage: image,
    ...(input.noindex ? { robots: 'noindex, nofollow' } : {}),
  })
  useHead({ link: [{ rel: 'canonical', href: abs(input.path) }] })
}
