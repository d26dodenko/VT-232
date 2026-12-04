import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly heading: Locator;
  readonly proceedButton: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /your cart/i });
    this.proceedButton = page.getByRole('button', { name: /proceed to checkout/i });
    this.emptyMessage = page.getByText(/your cart is empty/i);
  }

  async open() {
    await this.goto('/cart');
  }

  async expectNotEmpty() {
    await expect(this.proceedButton).toBeVisible({ timeout: 10000 });
  }

  async proceedToCheckout() {
    await this.proceedButton.click();
  }
}
