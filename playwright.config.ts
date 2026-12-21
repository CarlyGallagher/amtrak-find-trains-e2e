import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  // Fail the run if a stray `test.only` is committed.
  forbidOnly: env.isCI,
  retries: env.retries,
  // Kept low on purpose: these tests hit a live production site.
  workers: env.workers,
  fullyParallel: false,

  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseUrl,
    headless: !env.headed,
    locale: env.locale,
    timezoneId: env.timezoneId,
    // Amtrak's own automation hook: lets us write page.getByTestId('fare-finder-cmp').
    testIdAttribute: 'amt-auto-test-id',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 15'] },
    },
    {
      // Small-screen coverage: the smallest current iPhone viewport (375×667).
      name: 'mobile-safari-small',
      use: { ...devices['iPhone SE (3rd gen)'] },
    },
  ],
});
