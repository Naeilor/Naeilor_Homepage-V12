import { expect, test } from '@playwright/test'

const pages = [
  ['impressum', 'Impressum'],
  ['datenschutz', 'Datenschutzerklärung'],
  ['verkaufsbedingungen', 'Verkaufsbedingungen'],
  ['nutzungsbedingungen', 'Nutzungsbedingungen'],
] as const

for (const [slug, title] of pages) {
  test(`${slug}.html liefert Status 200, eine h1 "${title}" und einen Rücklink`, async ({ page }) => {
    const res = await page.goto(`${slug}.html`)
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Zurück zur Startseite' })).toBeVisible()
  })
}

test('Impressum behält die Angaben aus dem Prototyp unverändert', async ({ page }) => {
  await page.goto('impressum.html')
  const text = await page.locator('main').innerText()
  expect(text).toContain('Meller Straße 56')
  expect(text).toContain('kontakt@naeilor.de')
})
