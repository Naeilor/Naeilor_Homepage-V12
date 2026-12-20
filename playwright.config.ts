import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4179/Naeilor_Homepage-V12/' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'npm run preview:static',
    url: 'http://localhost:4179/Naeilor_Homepage-V12/index.html',
    reuseExistingServer: true,
  },
})
