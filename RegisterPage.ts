import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly passwordInput: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileInput: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.passwordInput = page.locator('#password');
    this.firstNameInput = page.locator('#first_name');
    this.lastNameInput = page.locator('#last_name');
    this.addressInput = page.locator('#address1');
    this.stateInput = page.locator('#state');
    this.cityInput = page.locator('#city');
    this.zipcodeInput = page.locator('#zipcode');
    this.mobileInput = page.locator('#mobile_number');
    this.createAccountButton = page.getByRole('button', { name: /create account/i });
  }

  async fillRegistrationForm() {
    await this.passwordInput.fill('Test1234');
    await this.firstNameInput.fill('Abdo');
    await this.lastNameInput.fill('Test');
    await this.addressInput.fill('123 Main St');
    await this.stateInput.fill('Cairo');
    await this.cityInput.fill('Cairo');
    await this.zipcodeInput.fill('12345');
    await this.mobileInput.fill('01012345678');
    await this.createAccountButton.click();
  }
}