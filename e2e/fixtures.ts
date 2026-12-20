import { expect, test as base } from '@playwright/test'

/**
 * Wartet nach jedem page.goto, bis Nuxt fertig hydriert ist. Ohne das klickt ein Test
 * auf langsamen Rechnern (CI) schon, bevor die Ereignis-Handler hängen — der Klick geht ins Leere.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    page.goto = (async (...args: Parameters<typeof goto>) => {
      const response = await goto(...args)
      await page
        .waitForFunction(() => (window as any).useNuxtApp?.().isHydrating === false, null, { timeout: 15000 })
        .catch(() => {})
      return response
    }) as typeof page.goto
    await use(page)
  },
})

export { expect }
