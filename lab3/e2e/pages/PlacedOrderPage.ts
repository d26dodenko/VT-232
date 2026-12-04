import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PlacedOrderPage extends BasePage {
  readonly successHeading: Locator;
  readonly successText: Locator;

  constructor(page: Page) {
    super(page);
    this.successHeading = page.getByRole('heading', {
      name: /order placed successfully/i,
    });
    this.successText = page.getByText(/order placed successfully/i);
  }

  async expectSuccess() {
    await this.page.waitForURL(/\/placed/, { timeout: 20000 });
    await expect(this.successHeading.or(this.successText).first()).toBeVisible({
      timeout: 10000,
    });
  }
}