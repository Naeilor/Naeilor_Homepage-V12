import { expect, test } from './fixtures'
import type { Page } from '@playwright/test'

async function scrollHero(page: Page, p: number) {
  await page.evaluate((p) => {
    const h = document.querySelector('.hero') as HTMLElement
    window.scrollTo(0, (h.offsetHeight - innerHeight) * 0.9 * p)
  }, p)
  await expect.poll(async () => Number(await page.locator('.hero').getAttribute('data-progress')), { timeout: 8000 }).toBeCloseTo(p, 1)
}

test('Bildansicht zeigt das Bild in voller Auflösung, nicht 2×2 Pixel', async ({ page }) => {
  await page.goto('kollektion/poncho-ocean.html')
  await page.getByRole('button', { name: /Bild vergrößern/ }).first().click()
  const img = page.locator('dialog img')
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => (i.complete ? i.naturalWidth : 0))).toBeGreaterThan(300)
})

test('Header ist lesbar, sobald der Hero sich löst', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('index.html')
  await scrollHero(page, 1)
  await page.evaluate(() => window.scrollBy(0, 400))
  await expect(page.locator('.site-header:not(.site-header--ghost)')).toHaveClass(/is-solid/)
})

test('geöffnetes Mobilmenü liegt über der hellen Hero-Kopie', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('index.html')
  await scrollHero(page, 1)
  await page.locator('.site-header:not(.site-header--ghost) .menu-toggle').click()
  const z = await page.evaluate(() => ({
    header: Number(getComputedStyle(document.querySelector('.site-header:not(.site-header--ghost)')!).zIndex),
    inv: Number(getComputedStyle(document.querySelector('.hero__inv')!).zIndex),
  }))
  expect(z.header).toBeGreaterThan(z.inv)
})

test('Hero wird bei niedrigem Hochformat (375×553) nicht festgehalten', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 })
  await page.goto('index.html')
  await expect(page.locator('.hero')).toHaveClass(/hero--static/)
  expect(await page.locator('.hero__stage').evaluate((e) => getComputedStyle(e).position)).not.toBe('sticky')
})

test('Hero bleibt bei normalem Hochformat (390×844) festgehalten', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('index.html')
  await expect(page.locator('.hero')).not.toHaveClass(/hero--static/)
  expect(await page.locator('.hero__stage').evaluate((e) => getComputedStyle(e).position)).toBe('sticky')
})

test('Formular verrät ohne JavaScript keine Eingaben in der Adresse', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false })
  const page = await ctx.newPage()
  await page.goto('fragen.html')
  await expect(page.locator('form.contact')).toBeHidden()
  await expect(page.getByRole('link', { name: 'kontakt@naeilor.de' }).first()).toBeVisible()
  await ctx.close()
})

test('Buttons füllen sich beim Hover ohne unlesbaren Text', async ({ page }) => {
  await page.goto('index.html')
  const ghost = page.locator('.closing .btn--ghost')
  await ghost.scrollIntoViewIfNeeded()
  await ghost.hover()
  await page.waitForTimeout(900)
  const c = await ghost.evaluate((el) => {
    const s = getComputedStyle(el)
    const f = getComputedStyle(el, '::before')
    return { color: s.color, fill: f.backgroundColor, transform: f.transform }
  })
  expect(c.color).not.toBe(c.fill)
  const t = c.transform.replace('matrix(', '').replace(')', '').split(',').map(Number)
  expect([t[4], t[5]]).toEqual([0, 0])
})

test('Filter-Buttons füllen sich beim Hover mit lesbarer Schrift', async ({ page }) => {
  await page.goto('kollektion.html')
  const b = page.locator('.filter__btn[aria-pressed="false"]').first()
  await b.hover()
  await page.waitForTimeout(900)
  const c = await b.evaluate((el) => ({ color: getComputedStyle(el).color, fill: getComputedStyle(el, '::before').backgroundColor, t: getComputedStyle(el, '::before').transform }))
  expect(c.color).toBe('rgb(255, 255, 255)')
  expect(c.fill).not.toBe(c.color)
  expect(c.t).toBe('matrix(1, 0, 0, 1, 0, 0)')
})

test('solider Header liegt über der hellen Hero-Kopie, solange diese noch wegscrollt', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('index.html')
  await scrollHero(page, 1)
  await page.evaluate(() => window.scrollBy(0, 300))
  await expect(page.locator('.site-header:not(.site-header--ghost)')).toHaveClass(/is-solid/)
  const z = await page.evaluate(() => ({
    header: Number(getComputedStyle(document.querySelector('.site-header:not(.site-header--ghost)')!).zIndex),
    inv: Number(getComputedStyle(document.querySelector('.hero__inv')!).zIndex),
  }))
  expect(z.header).toBeGreaterThan(z.inv)
})

for (const [w, h] of [[1280, 800], [390, 844], [844, 390]] as const) {
  test(`Bildansicht füllt das Fenster, ohne es zu sprengen (${w}×${h})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await page.goto('kollektion/poncho-ocean.html')
    await page.getByRole('button', { name: /Bild vergrößern/ }).first().click()
    const box = await page.locator('dialog img').boundingBox()
    expect(box!.width).toBeLessThanOrEqual(w)
    expect(box!.height).toBeLessThanOrEqual(h)
    expect(box!.width > w * 0.6 || box!.height > h * 0.6).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog')).toBeHidden()
  })
}

test('Mobilmenü deckt die ganze Seite ab, sperrt das Scrollen und der Burger wird zum X', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('kollektion.html')
  const toggle = page.locator('.site-header:not(.site-header--ghost) .menu-toggle')
  await expect(toggle).toHaveAccessibleName('Menü')
  await toggle.click()
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' })
  await expect(nav).toBeVisible()
  await page.waitForTimeout(600)
  const box = await nav.boundingBox()
  expect([box!.x, box!.y, box!.width, box!.height]).toEqual([0, 0, 390, 844])
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
  const rot = await toggle.locator('.menu-toggle__bar').first().evaluate((e) => getComputedStyle(e).transform)
  expect(rot).not.toBe('none')
  await toggle.click()
  await expect(nav).toBeHidden()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
})
