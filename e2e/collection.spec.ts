import { expect, test } from '@playwright/test'

test('Kollektion zeigt zehn Produkte', async ({ page }) => {
  await page.goto('kollektion')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[data-product]')).toHaveCount(10)
})

test('Filter "Ponchos" zeigt fünf Produkte und sagt die Anzahl an', async ({ page }) => {
  await page.goto('kollektion')
  const btn = page.getByRole('button', { name: 'Ponchos' })
  await expect(btn).toHaveAttribute('aria-pressed', 'false')
  await btn.click()
  await expect(btn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-product]:visible')).toHaveCount(5)
  await expect(page.locator('main').getByRole('status')).toHaveText('5 Produkte')
})

test('Produktseite zeigt Angabe folgt statt erfundener Daten und keinen Preis', async ({ page }) => {
  await page.goto('kollektion/poncho-ocean')
  await expect(page.getByRole('heading', { level: 1, name: 'Surf-Poncho Ocean' })).toBeVisible()
  await expect(page.getByText('Angabe folgt').first()).toBeVisible()
  expect(await page.locator('main').innerText()).not.toContain('€')
})

test('unbekanntes Produkt liefert 404 mit Fehlerseite', async ({ page }) => {
  const res = await page.goto('kollektion/gibt-es-nicht')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: 'Seite nicht gefunden' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Zur Startseite', exact: true })).toBeVisible()
})

test('shop.html leitet auf die Kollektion', async ({ page }) => {
  await page.goto('shop.html')
  await expect(page).toHaveURL(/\/kollektion$/)
})

test('Startseite zeigt genau drei Highlights', async ({ page }) => {
  await page.goto('index.html')
  await expect(page.locator('.highlights [data-product]')).toHaveCount(3)
})
