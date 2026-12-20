import { expect, test } from '@playwright/test'

test.describe('Shop-Hinweis', () => {
  test('Startseite zeigt "Shop öffnet bald" ohne Shop-Link', async ({ page }) => {
    await page.goto('index.html')
    await expect(page.getByRole('note').filter({ hasText: 'Shop öffnet bald' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Zum Shop/ })).toHaveCount(0)
    await expect(page.locator('a[href*="naeilor.shop"]')).toHaveCount(0)
  })
})
