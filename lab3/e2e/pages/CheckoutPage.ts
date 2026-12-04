import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly pinCode: Locator;
  readonly placeOrderBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.locator('input[name="firstName"]');
    this.lastName = page.locator('input[name="lastName"]');
    this.email = page.locator('input[name="email"]');
    this.address = page.locator('input[name="address"]');
    this.city = page.locator('input[name="city"]');
    this.pinCode = page.locator('input[name="pinCode"]');
    this.placeOrderBtn = page.getByRole('button', { name: /place order/i });
  }

  async open() {
    await this.goto('/checkout');
  }

  async fillShipping(data: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    pinCode: string;
  }) {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.email.fill(data.email);
    await this.address.fill(data.address);
    await this.city.fill(data.city);
    await this.pinCode.fill(data.pinCode);
  }

  async placeOrder() {
    await this.placeOrderBtn.click();
  }
}
