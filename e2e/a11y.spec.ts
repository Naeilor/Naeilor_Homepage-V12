import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'
import type { Page } from '@playwright/test'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const paths = ['index.html', 'marke.html', 'kollektion.html', 'kollektion/poncho-ocean.html', 'fragen.html', 'impressum.html', 'datenschutz.html', 'verkaufsbedingungen.html', 'nutzungsbedingungen.html', 'nicht-da']

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(' | ')})`)).toEqual([])
}

for (const path of paths) {
  test(`${path} hat keine Axe-Verstöße`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' })
    await audit(page)
  })
}

async function scrollHero(page: Page, p: number) {
  await page.evaluate((p) => {
    const h = document.querySelector('.hero') as HTMLElement
    window.scrollTo(0, (h.offsetHeight - innerHeight) * 0.9 * p)
  }, p)
  await expect.poll(async () => Number(await page.locator('.hero').getAttribute('data-progress')), { timeout: 8000 }).toBeCloseTo(p, 1)
}

for (const p of [0, 1]) {
  test(`Hero bei Fortschritt ${p} hat keine Axe-Verstöße`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('index.html', { waitUntil: 'networkidle' })
    await scrollHero(page, p)
    await audit(page)
  })
}

test('Mobilmenü offen hat keine Axe-Verstöße', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('marke.html', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Menü' }).click()
  await page.waitForTimeout(900) // Einblend-Animation der Menüpunkte abwarten
  await audit(page)
})

test('Bildansicht offen hat keine Axe-Verstöße', async ({ page }) => {
  await page.goto('kollektion/poncho-ocean.html', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Bild vergrößern/ }).first().click()
  await audit(page)
})

test('Formular mit Fehlern hat keine Axe-Verstöße', async ({ page }) => {
  await page.goto('fragen.html', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Nachricht senden' }).click()
  await page.waitForTimeout(900) // Einblend-Animation (0,6 s) abwarten, sonst misst axe halbtransparente Schrift
  await audit(page)
})
