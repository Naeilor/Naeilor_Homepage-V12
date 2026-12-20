import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const INDEXABLE = '.output-seo/public'
const PREVIEW = '.output/public'
const SITE = 'https://naeilor.github.io'

const read = (dir: string, file: string) => readFileSync(join(dir, file), 'utf8')
const fileFor = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)
const meta = (html: string, attr: 'name' | 'property', key: string) =>
  html.match(new RegExp(`<meta[^>]*${attr}="${key}"[^>]*content="([^"]*)"`, 'i'))?.[1] ?? html.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${key}"`, 'i'))?.[1]
const title = (html: string) => html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
const canonical = (html: string) => html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1]
const jsonLd = (html: string): Record<string, unknown>[] => {
  const raw = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!))
  return raw.flatMap((j) => (Array.isArray(j['@graph']) ? j['@graph'] : [j]))
}
const hasType = (n: Record<string, unknown>, t: string) => [n['@type']].flat().includes(t)

const sitemapPaths = () =>
  [...read(INDEXABLE, 'sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname.replace(/\/$/, '') || '/')

describe('indexierbarer Build', () => {
  it('hat vorab gebaute Dateien (vorher npm run build:seo)', () => {
    expect(existsSync(join(INDEXABLE, 'index.html'))).toBe(true)
  })

  const expected = ['/', '/marke', '/kollektion', '/kollektion/poncho-ocean', '/fragen', '/impressum', '/datenschutz', '/verkaufsbedingungen', '/nutzungsbedingungen']
  it('Sitemap enthält die Seiten, aber weder /shop noch /404', () => {
    const paths = sitemapPaths()
    for (const p of expected) expect(paths).toContain(p)
    expect(paths).not.toContain('/shop')
    expect(paths.some((p) => p.includes('404'))).toBe(false)
  })

  it.each(expected)('%s hat Titel, Beschreibung, Canonical und Vorschau-Daten', (path) => {
    const html = read(INDEXABLE, fileFor(path))
    expect(title(html).length).toBeGreaterThan(3)
    expect(title(html).length).toBeLessThanOrEqual(60)
    const d = meta(html, 'name', 'description') ?? ''
    expect(d.length).toBeGreaterThan(20)
    expect(d.length).toBeLessThanOrEqual(160)
    expect(canonical(html)?.startsWith(SITE)).toBe(true)
    expect(meta(html, 'property', 'og:title')).toBeTruthy()
    expect(meta(html, 'property', 'og:image')?.startsWith('https://')).toBe(true)
    expect(html).not.toMatch(/content="[^"]*noindex/)
    expect(jsonLd(html).length).toBeGreaterThan(0)
  })

  it('Produktseite hat Product-Daten ohne offers', () => {
    const nodes = jsonLd(read(INDEXABLE, 'kollektion/poncho-ocean.html'))
    const product = nodes.find((n) => hasType(n, 'Product'))
    expect(product).toBeTruthy()
    expect(product).not.toHaveProperty('offers')
    expect(JSON.stringify(nodes)).not.toContain('"offers"')
  })

  it('Fragen-Seite hat FAQPage nur mit beantworteten Fragen', () => {
    const faq = jsonLd(read(INDEXABLE, 'fragen.html')).find((n) => hasType(n, 'FAQPage'))
    expect(faq).toBeTruthy()
    expect((faq as { mainEntity: unknown[] }).mainEntity).toHaveLength(2)
  })

  it('Startseite beschreibt die Organisation', () => {
    const org = jsonLd(read(INDEXABLE, 'index.html')).find((n) => hasType(n, 'Organization'))
    expect(org).toMatchObject({ name: 'NAEILOR' })
  })

  it('llms.txt nennt alle zehn Produkte', () => {
    const txt = read(INDEXABLE, 'llms.txt')
    expect(txt.startsWith('# NAEILOR')).toBe(true)
    expect([...txt.matchAll(/\/kollektion\/[a-z-]+\)/g)]).toHaveLength(10)
  })

  it('robots.txt erlaubt alles und verweist auf die Sitemap', () => {
    const robots = read(INDEXABLE, 'robots.txt')
    expect(robots).toContain('Sitemap:')
    expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m)
  })
})

describe('Vorschau-Build (GitHub Pages, noindex)', () => {
  it('trägt noindex auf allen geprüften Seiten', () => {
    for (const f of ['index.html', 'marke.html', 'kollektion/poncho-ocean.html']) {
      expect(read(PREVIEW, f)).toMatch(/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/)
    }
  })
  it('shop.html und 404 sind nie indexierbar', () => {
    expect(read(INDEXABLE, 'shop.html')).toMatch(/noindex/)
    expect(read(INDEXABLE, '404.html')).toMatch(/noindex/)
  })
})

describe('Vorschau-Build (nicht indexierbar)', () => {
  it('veröffentlicht keine Sitemap', () => {
    expect(existsSync(join(PREVIEW, 'sitemap.xml'))).toBe(false)
  })
  it('zeigt in Canonical-Links auf die aktuelle Pages-Adresse', () => {
    expect(canonical(read(PREVIEW, 'index.html'))).toBe(`${SITE}/Naeilor_Homepage-V12/`)
  })
})
