import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly signupLoginLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.signupLoginLink = page.getByRole('link', { name: /signup \/ login/i });
    this.productsLink = page.getByRole('link', { name: /products/i }).first();
    this.cartLink = page.getByRole('link', { name: /cart/i }).first();
    this.logoutLink = page.getByRole('link', { name: /logout/i });
  }

  async goto() {
    await this.page.goto('/');
  }

  async goToLogin() {
    await this.signupLoginLink.click();
  }

  async goToProducts() {
    await this.productsLink.click();
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async logout() {
    await this.logoutLink.click();
  }
}