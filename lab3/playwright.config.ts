import { defineConfig, devices } from '@playwright/test';

/**
 * По умолчанию — локальный Vite (http://localhost:5173).
 * Против удалённого стенда:
 *   BASE_URL=https://... npm run test:e2e
 *
 * Внимание: у Vercel-стенда /signup и /login отдают 404 при прямом заходе
 * (нет SPA rewrite). Для E2E нужен локальный frontend или корректный деплой.
 */
const baseURL =
  process.env.BASE_URL ||
  process.env.PLAYWRIGHT_BASE_URL ||
  'http://localhost:5173';

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-report/results.json' }],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // Автоматически поднимает frontend, если он ещё не запущен
  webServer: {
    command: 'npm run dev --prefix frontend',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});