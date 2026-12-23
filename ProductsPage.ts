import { Page, Locator } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly firstProduct: Locator;
  readonly firstAddToCart: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.firstProduct = page.locator('.productinfo').first();
    this.firstAddToCart = page.locator('.productinfo .add-to-cart').first();
  }

  async goto() {
    await this.page.goto('/products');
  }

  async searchProduct(name: string) {
    await this.searchInput.fill(name);
    await this.searchButton.click();
  }

  async addFirstProductToCart() {
    await this.firstProduct.hover();
    await this.firstAddToCart.click();
    await this.page.waitForTimeout(1500);
  }
}