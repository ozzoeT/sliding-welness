import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:4173/sliding-welness/' },
  webServer: {
    // Build normale su :4173, build protetta da password su :4175.
    command: 'node scripts/serve-e2e.mjs',
    url: 'http://localhost:4175/sliding-welness/',
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
