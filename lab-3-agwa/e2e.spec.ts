import { test, expect, BrowserContext, Page } from '@playwright/test';
import { HomePage } from './HomePage';
import { SignupPage } from './SignupPage';
import { RegisterPage } from './RegisterPage';
import { LoginPage } from './LoginPage';
import { ProductsPage } from './ProductsPage';
import { CartPage } from './CartPage';
import { CheckoutPage } from './CheckoutPage';

const TEST_EMAIL = `abdo${Date.now()}@test.com`;
const TEST_PASSWORD = 'Test1234';

let context: BrowserContext;
let page: Page;

test.describe.configure({ mode: 'serial' });

test.describe('Automation Exercise E2E Tests', () => {

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('1. User can register', async () => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.goToLogin();

    const signupPage = new SignupPage(page);
    await signupPage.fillSignupForm('Abdo Test', TEST_EMAIL);

    const registerPage = new RegisterPage(page);
    await registerPage.fillRegistrationForm();

    await expect(page.getByText(/account created/i)).toBeVisible({ timeout: 10000 });
  });

  test('2. User can login', async () => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.goToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(TEST_EMAIL, TEST_PASSWORD);

    await expect(page.getByText(/logged in as/i)).toBeVisible({ timeout: 10000 });
  });

  test('3. User can search for a product', async () => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.goToProducts();

    const productsPage = new ProductsPage(page);
    await productsPage.searchProduct('T-Shirt');

    await expect(page.getByText(/searched products/i)).toBeVisible({ timeout: 10000 });
    await expect(productsPage.firstProduct).toBeVisible();
  });

  test('4. User can add product to cart', async () => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.goToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
    await page.waitForTimeout(1000);

    await homePage.goToProducts();
    const productsPage = new ProductsPage(page);
    await productsPage.addFirstProductToCart();

    await page.goto('/view_cart');
    await page.waitForTimeout(2000);

    const cartPage = new CartPage(page);
    await expect(cartPage.cartItems.first()).toBeVisible({ timeout: 15000 });
  });

  test('5. User can place an order', async () => {
    await page.goto('/view_cart');
    await page.waitForTimeout(2000);

    const cartPage = new CartPage(page);
    await cartPage.proceedToCheckoutPage();
    await page.waitForTimeout(2000);

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.placeOrder();
    await page.waitForTimeout(2000);
    await checkoutPage.fillPaymentAndPay();

    await expect(page.getByText(/order placed/i)).toBeVisible({ timeout: 15000 });
  });

  test('6. User can logout', async () => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.logout();

    await expect(page.getByRole('link', { name: /signup \/ login/i })).toBeVisible({ timeout: 10000 });
  });
});
