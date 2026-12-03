const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './lab',
  timeout: 60000,
  expect: { timeout: 15000 },
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  outputDir: './lab/reports/test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: './lab/reports/playwright', open: 'never' }],
    ['junit', { outputFile: './lab/reports/junit.xml' }]
  ],
  use: {
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
    video: 'retain-on-failure'
  },

  webServer: [
    {
      command: 'cd backend && node index.js',
      port: 5000,
      timeout: 180000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'cd frontend && npm run dev',
      port: 5173,
      timeout: 180000,
      reuseExistingServer: !process.env.CI,
    }
  ],
  projects: [
    {
      name: 'integration',
      testMatch: '**/integration/**/*.spec.cjs'
    },
    {
      name: 'e2e',
      testMatch: '**/e2e/**/*.spec.cjs',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5173',
        viewport: { width: 1920, height: 1080 }
      }
    }
  ]
});