import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartItems: Locator;
  readonly proceedToCheckout: Locator;

  constructor(page: Page) {
    this.page = page;
    // أي صف في جدول السلة (أو .cart_info)
    this.cartItems = page.locator('.cart_info tbody tr, table tbody tr');
    this.proceedToCheckout = page.getByText(/proceed to checkout/i);
  }

  async goto() {
    await this.page.goto('/view_cart');
  }

  async proceedToCheckoutPage() {
    await this.proceedToCheckout.click();
  }
}