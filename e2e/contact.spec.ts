import { expect, test } from '@playwright/test'

test.describe('Kontaktformular', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('fragen')
  })

  test('leeres Absenden zeigt beide Pflichtfehler und setzt den Fokus auf die E-Mail', async ({ page }) => {
    await page.getByRole('button', { name: 'Nachricht senden' }).click()
    await expect(page.getByText('Bitte gib deine E-Mail-Adresse an.')).toBeVisible()
    await expect(page.getByText('Bitte schreib uns eine kurze Nachricht.')).toBeVisible()
    await expect(page.getByLabel(/E-Mail/)).toBeFocused()
    await expect(page.getByLabel(/E-Mail/)).toHaveAttribute('aria-invalid', 'true')
  })

  test('jedes Feld hat ein zugeordnetes Label', async ({ page }) => {
    await expect(page.getByLabel(/E-Mail/)).toBeVisible()
    await expect(page.getByLabel(/Nachricht/)).toBeVisible()
    await expect(page.getByLabel(/Name/)).toBeVisible()
  })

  test('ohne Endpunkt öffnet sich das Mailprogramm und die Seite erklärt es', async ({ page }) => {
    await page.getByLabel(/E-Mail/).fill('mia@example.com')
    await page.getByLabel(/Nachricht/).fill('Hallo, ich habe eine Frage.')
    await page.getByRole('button', { name: 'Nachricht senden' }).click()
    await expect(page.locator('main').getByRole('status')).toContainText('Dein Mailprogramm sollte sich öffnen')
    await expect(page.locator('main').getByRole('status')).toContainText('kontakt@naeilor.de')
  })

  test('Spamfeld ist für Tastatur und Screenreader unsichtbar', async ({ page }) => {
    const trap = page.locator('input[name="website"]')
    await expect(trap).toHaveAttribute('tabindex', '-1')
    await expect(trap).toHaveAttribute('aria-hidden', 'true')
  })
})
