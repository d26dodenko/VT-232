import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly productCards: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /products/i });
    // Карточки имеют класс group (см. Product.tsx)
    this.productCards = page.locator('.group');
  }

  async open() {
    await this.goto('/products');
  }

  async waitForProductsLoaded() {
    await expect(this.productCards.first()).toBeVisible({ timeout: 15000 });
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  /** Выбрать размер у первой карточки и нажать Add Cart */
  async addFirstProductToCart(size?: string) {
    const firstCard = this.productCards.first();
    await expect(firstCard).toBeVisible();

    const sizeSelect = firstCard.locator('select');
    if (await sizeSelect.count()) {
      if (size) {
        await sizeSelect.selectOption(size);
      } else {
        // берём первое доступное значение
        const options = sizeSelect.locator('option');
        const value = await options.first().getAttribute('value');
        if (value) await sizeSelect.selectOption(value);
      }
    }

    const addBtn = firstCard.getByRole('button', { name: /add cart/i });
    await addBtn.click();
  }
}
