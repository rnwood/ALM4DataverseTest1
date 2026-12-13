import { defineConfig, devices } from '@playwright/test';

const globalTimeoutMinutes = Number(process.env.ALM_TEST_TIMEOUT_MINUTES ?? '30');

export default defineConfig({
  // The auth setup lives in alm/, outside the tests folder, so the project root
  // is the test directory and each project selects its own files.
  testDir: '.',
  fullyParallel: false,
  workers: 1,
  globalTimeout: globalTimeoutMinutes * 60_000,
  use: {
    baseURL: process.env.ALM_TEST_BASE_URL,
    trace: 'retain-on-failure',
  },
  reporter: [
    ['html', { outputFolder: process.env.ALM_TEST_REPORT_DIR ?? 'playwright-report', open: 'never' }],
    ['junit', { outputFile: process.env.ALM_TEST_JUNIT_FILE ?? 'playwright-results/results.xml' }],
  ],
  projects: [
    { name: 'auth', testMatch: /alm\/auth\.setup\.ts/ },
    {
      name: 'chromium',
      testMatch: /tests\/.*\.(spec|test)\.ts/,
      dependencies: ['auth'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});