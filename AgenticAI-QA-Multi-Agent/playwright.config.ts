import { defineConfig, devices } from '@playwright/test';
// Future approved application-specific suites only. No target or business specs supplied.
export default defineConfig({
  testDir: './tests/generated',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'output/future-playwright-report' }]],
  use: { ...devices['Desktop Chrome'], baseURL: process.env.APP_BASE_URL || undefined, trace: 'retain-on-failure', screenshot: 'only-on-failure', video: 'off' },
});
