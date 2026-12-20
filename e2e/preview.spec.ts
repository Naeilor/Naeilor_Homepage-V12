import { expect, test } from '@playwright/test'

test.describe('Shop-Hinweis', () => {
  test('Startseite zeigt "Shop öffnet bald" ohne Shop-Link', async ({ page }) => {
    await page.goto('index.html')
    await expect(page.getByRole('note').filter({ hasText: 'Shop öffnet bald' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Zum Shop/ })).toHaveCount(0)
    await expect(page.locator('a[href*="naeilor.shop"]')).toHaveCount(0)
  })
})

const BASE_PATH = '/Naeilor_Homepage-V12/'
const pages: [string, RegExp][] = [
  ['index.html', /find your flow/i],
  ['marke.html', /^marke$/i],
  ['kollektion.html', /^kollektion$/i],
  ['kollektion/poncho-ocean.html', /surf-poncho ocean/i],
  ['fragen.html', /fragen/i],
  ['impressum.html', /^impressum$/i],
  ['datenschutz.html', /datenschutz/i],
  ['verkaufsbedingungen.html', /verkaufsbedingungen/i],
  ['nutzungsbedingungen.html', /nutzungsbedingungen/i],
]

test.describe('Direktaufruf unter dem Unterpfad', () => {
  for (const [path, heading] of pages) {
    test(`${path} lädt vollständig, ohne Fehler und ohne fremde Hosts`, async ({ page }) => {
      const problems: string[] = []
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`${m.type()}: ${m.text()}`))
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
      page.on('response', (r) => {
        if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`)
        if (new URL(r.url()).host !== 'localhost:4179') problems.push(`fremder Host: ${r.url()}`)
      })
      const res = await page.goto(path, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(heading)
      await expect(page.getByText('Seite nicht gefunden')).toHaveCount(0)
      expect(problems).toEqual([])
    })
  }

  test('unbekannte Adresse liefert 404 mit Fehlerseite', async ({ page }) => {
    const res = await page.goto('nicht-da')
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Seite nicht gefunden' })).toBeVisible()
  })

  test('alle internen Links der Startseite liefern 200', async ({ page, request }) => {
    await page.goto('index.html')
    const hrefs = await page.locator('a[href]').evaluateAll((els) => [...new Set(els.map((e) => (e as HTMLAnchorElement).href))])
    const internal = hrefs.filter((h) => h.startsWith('http://localhost:4179' + BASE_PATH))
    expect(internal.length).toBeGreaterThan(5)
    for (const h of internal) expect((await request.get(h.split('#')[0]!)).status(), h).toBe(200)
  })
})
