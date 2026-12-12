import { Page, expect } from '@playwright/test';

export class SignupPage {
  constructor(private page: Page) {}

  async register(name: string, email: string, password: string) {
    await this.page.goto('/signup');
    await this.page.locator('input[placeholder="Name"]').fill(name);
    await this.page.locator('input[placeholder="Email"]').fill(email);
    await this.page.locator('input[placeholder="Password"]').fill(password);
    await this.page.locator('button[type="submit"]').click();
  }
}

export class LoginPage {
  constructor(private page: Page) {}

  async login(email: string, password: string) {
    await this.page.goto('/login');
    await this.page.locator('input[type="email"]').fill(email);
    await this.page.locator('input[type="password"]').fill(password);
    await this.page.locator('button[type="submit"]').click();
  }

  async logout() {
    await this.page.locator('button:has-text("Logout")').click();
  }
}

export class ProductPage {
  constructor(private page: Page) {}

  async openCatalog() {
    await this.page.goto('/');
  }

  async addFirstProductToCart() {
    await this.page.waitForSelector('img');
    await this.page.locator('img').first().click();

    const sizeSelect = this.page.locator('select');
    if (await sizeSelect.count() > 0) {
        await sizeSelect.selectOption({ index: 1 });
    }

    await this.page.locator('button:has-text("Add Cart")').first().click();
  }
}

export class CheckoutPage {
  constructor(private page: Page) {}

  async checkout() {
    await this.page.goto('/cart');
    await this.page.locator('button:has-text("Proceed to Checkout")').click();
    await this.page.waitForTimeout(2000);
  }

  async verifyOrderPlaced() {
    await expect(this.page.locator('text=Order Placed Successfully!')).toBeVisible({ timeout: 10000 });
  }
}