import { expect, test } from '@playwright/test'

test('erster Tab auf der Startseite landet im Sprunglink', async ({ page }) => {
  await page.goto('index.html')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Zum Inhalt springen' })).toBeFocused()
})

test('Mobilmenü fängt den Fokus, schließt mit Escape und gibt den Fokus zurück', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('marke.html')
  const toggle = page.locator('.site-header:not(.site-header--ghost) .menu-toggle')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' })
  await expect(nav.getByRole('link', { name: 'Marke' })).toBeFocused()
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('header'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()
})

test('Bildansicht öffnet, schließt mit Escape und gibt den Fokus zurück', async ({ page }) => {
  await page.goto('kollektion/poncho-ocean.html')
  const thumb = page.getByRole('button', { name: /Bild vergrößern/ }).first()
  await thumb.click()
  await expect(page.getByRole('dialog', { name: 'Bildansicht' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Bildansicht' })).toBeHidden()
  await expect(thumb).toBeFocused()
})

test('Filter lässt sich mit der Leertaste bedienen', async ({ page }) => {
  await page.goto('kollektion.html')
  const btn = page.getByRole('button', { name: 'Hoodies' })
  await btn.focus()
  await page.keyboard.press('Space')
  await expect(btn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-product]:visible')).toHaveCount(2)
})

for (const width of [640, 320]) {
  test(`kein horizontales Scrollen bei ${width}px Breite (Zoom/Reflow)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 })
    for (const path of ['index.html', 'marke.html', 'kollektion.html', 'kollektion/poncho-ocean.html', 'fragen.html', 'impressum.html', 'verkaufsbedingungen.html', 'nutzungsbedingungen.html', 'datenschutz.html']) {
      await page.goto(path, { waitUntil: 'networkidle' })
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(over, `${path} @${width}`).toBeLessThanOrEqual(0)
    }
  })
}
