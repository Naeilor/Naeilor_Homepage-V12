import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = `${config.public.siteUrl}${config.app.baseURL.replace(/\/$/, '')}`
  const [start, products, pages] = await Promise.all([
    queryCollection(event, 'start').first(),
    queryCollection(event, 'produkte').order('order', 'ASC').all(),
    queryCollection(event, 'seiten').all(),
  ])
  const legal = new Set(['impressum', 'datenschutz', 'verkaufsbedingungen', 'nutzungsbedingungen'])
  const lines = [
    '# NAEILOR',
    '',
    `> ${start?.hero.title ?? 'NAEILOR'}: Surfwear mit eigener Linie. Surf-Ponchos, Hoodies und T-Shirts. Free minds. No limits.`,
    '',
    'NAEILOR ist eine GbR mit Sitz in Bielefeld. Einen Online-Shop gibt es noch nicht; die Seite stellt die Marke und die Kollektion vor.',
    '',
    '## Seiten',
    '',
    ...pages.filter((p) => !legal.has(p.path.slice(1))).map((p) => `- [${p.title}](${base}${p.path}): ${p.description}`),
    `- [Kollektion](${base}/kollektion): Alle Styles im Überblick.`,
    `- [Fragen & Kontakt](${base}/fragen): Häufige Fragen und Kontaktformular.`,
    '',
    '## Kollektion',
    '',
    ...products.map((p) => `- [${p.title}](${base}${p.path}): ${p.summary}`),
    '',
    '## Rechtliches',
    '',
    ...pages.filter((p) => legal.has(p.path.slice(1))).map((p) => `- [${p.title}](${base}${p.path})`),
    '',
  ]
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return lines.join('\n')
})
