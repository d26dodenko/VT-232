import { Page, Locator, expect } from '@playwright/test';

/**
 * Базовый Page Object — общие действия для всех страниц.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string = '/') {
    await this.page.goto(path);
  }

  async waitForToast(text?: string | RegExp) {
    const toast = this.page.locator('.Toastify__toast, [class*="toast"]').first();
    await expect(toast).toBeVisible({ timeout: 10000 });
    if (text) {
      await expect(toast).toContainText(text);
    }
  }

  /** Проверяем, что в navbar есть кнопка Logout (пользователь авторизован) */
  async expectLoggedIn() {
    await expect(this.page.getByRole('button', { name: /logout/i })).toBeVisible({
      timeout: 10000,
    });
  }

  async expectLoggedOut() {
    // Login есть и в navbar, и в footer — берём только навигацию
    const navLogin = this.page
      .getByRole('navigation')
      .getByRole('link', { name: /login/i });
    await expect(navLogin).toBeVisible({ timeout: 10000 });
  }
}