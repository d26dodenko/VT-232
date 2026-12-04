import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignupPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly loginLink: Locator;

  constructor(page: Page) {
    super(page);
    // placeholder из Signup.tsx + fallback по type
    this.nameInput = page
      .getByPlaceholder('Name')
      .or(page.locator('input[type="text"]').first());
    this.emailInput = page
      .getByPlaceholder('Email')
      .or(page.locator('input[type="email"]'));
    this.passwordInput = page
      .getByPlaceholder('Password')
      .or(page.locator('input[type="password"]'));
    this.submitButton = page.getByRole('button', { name: /sign up/i });
    this.loginLink = page.getByText('Login', { exact: true });
  }

  async open() {
    await this.goto('/signup');
    // Если на стенде 404 — падаем с понятной ошибкой на кнопке
    await expect(this.submitButton).toBeVisible({ timeout: 15000 });
  }

  async fillForm(name: string, email: string, password: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async register(name: string, email: string, password: string) {
    await this.fillForm(name, email, password);
    await this.submit();
  }
}