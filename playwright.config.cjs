const { defineConfig } = require('@playwright/test');

const reuseExistingServer = !process.env.CI;
const slowMo = Number(process.env.PW_SLOWMO || 0);

module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'test-results/html' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  outputDir: 'test-results/artifacts',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: slowMo > 0 ? { slowMo } : undefined,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        headless: true,
        viewport: { width: 1440, height: 960 },
      },
    },
  ],
  webServer: [
    {
      command: 'npm run build --workspace=@aoyi/api && npm run start --workspace=@aoyi/api',
      url: 'http://127.0.0.1:3001/api/lists',
      timeout: 120_000,
      reuseExistingServer,
    },
    {
      command: 'npm run dev --workspace=@aoyi/web -- --host 127.0.0.1 --port 4173',
      url: 'http://127.0.0.1:4173',
      timeout: 120_000,
      reuseExistingServer,
    },
  ],
});
