import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './browser',
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    {
      name: 'firefox',
      testMatch: 'release.spec.ts',
      use: { browserName: 'firefox' },
    },
    {
      name: 'webkit',
      testMatch: ['release.spec.ts', 'svg-focus.spec.ts'],
      use: { browserName: 'webkit' },
    },
  ],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
