import { expect, test } from './fixtures'
import type { Page } from '@playwright/test'

async function scrollToProgress(page: Page, p: number) {
  await page.evaluate((p) => {
    const hero = document.querySelector('.hero') as HTMLElement
    const run = hero.offsetHeight - window.innerHeight
    window.scrollTo(0, run * 0.9 * p)
  }, p)
  await expect
    .poll(async () => Number(await page.locator('.hero').getAttribute('data-progress')), { timeout: 8000 })
    .toBeCloseTo(p, 1)
}

test.describe('Hero', () => {
  test('hat genau eine h1 und eine saubere helle Kopie', async ({ page }) => {
    await page.goto('index.html')
    await expect(page.locator('h1')).toHaveCount(1)
    const inv = page.locator('.hero__inv')
    await expect(inv).toHaveAttribute('aria-hidden', 'true')
    await expect(inv).toHaveAttribute('inert', '')
    expect(await inv.locator('h1, h2, a, button, input, [tabindex]').count()).toBe(0)
  })

  for (const [name, opts] of [
    ['reduzierte Bewegung', { reducedMotion: 'reduce' as const, viewport: { width: 1280, height: 720 } }],
    ['niedriges Fenster quer', { viewport: { width: 844, height: 390 } }],
  ] as const) {
    test(`wird bei ${name} nicht festgehalten`, async ({ browser }) => {
      const ctx = await browser.newContext(opts)
      const page = await ctx.newPage()
      await page.goto('index.html')
      const stagePos = await page.locator('.hero__stage').evaluate((e) => getComputedStyle(e).position)
      expect(stagePos).not.toBe('sticky')
      expect(await page.locator('.hero__inv').evaluate((e) => getComputedStyle(e).display)).toBe('none')
      const h = await page.locator('.hero').evaluate((e) => e.getBoundingClientRect().height)
      expect(h).toBeLessThan(opts.viewport.height * 2.2)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await ctx.close()
    })
  }

  test('zeigt ohne JavaScript Überschrift und Button', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto('index.html')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('.hero').getByRole('link', { name: 'Zur Kollektion' })).toBeVisible()
    await ctx.close()
  })

  test('Fokus bleibt an jeder Wellenposition sichtbar und nie in der Kopie', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('index.html')
    for (const p of [0, 0.5, 1]) {
      await scrollToProgress(page, p)
      await page.locator('.hero').getByRole('link', { name: 'Zur Kollektion' }).focus()
      const style = await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement as Element)
        return { outline: s.outlineStyle, shadow: s.boxShadow }
      })
      expect(style.outline).not.toBe('none')
      expect(style.shadow).not.toBe('none')
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab')
        const inside = await page.evaluate(() => !!document.activeElement?.closest('.hero__inv'))
        expect(inside).toBe(false)
      }
    }
  })
})
