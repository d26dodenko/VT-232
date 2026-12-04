import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class Navbar extends BasePage {
  readonly logoutButton: Locator;
  readonly loginLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.logoutButton = page.getByRole('button', { name: /logout/i });
    this.loginLink = page.getByRole('link', { name: /login/i });
    this.productsLink = page.getByRole('link', { name: /products/i });
    this.cartLink = page.getByRole('link', { name: /cart/i });
  }

  async logout() {
    await this.logoutButton.click();
  }
}
