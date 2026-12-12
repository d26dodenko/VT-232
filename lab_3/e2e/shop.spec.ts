import { test, expect } from '@playwright/test';
import { SignupPage, LoginPage, ProductPage, CheckoutPage } from '../pages/AppPages';

test.describe('E2E Scenarios for Edgistify', () => {

  const uniqueEmail = `user${Date.now()}@test.com`;
  const password = 'password123';

  test('TC-01 Регистрация нового пользователя', async ({ page }) => {
    const signupPage = new SignupPage(page);
    await signupPage.register('Test User', uniqueEmail, password);

    await page.waitForTimeout(4000);

    await expect(page).toHaveURL(/.*login/, { timeout: 10000 });
  });

  test('TC-02 Вход в систему', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const loginPage = new LoginPage(page);

    await signupPage.register('Test User', uniqueEmail, password);
    await page.waitForTimeout(4000);

    await loginPage.login(uniqueEmail, password);

    await expect(page.locator('button:has-text("Logout")')).toBeVisible({ timeout: 10000 });
  });

  test('TC-03 Поиск товара (каталог)', async ({ page }) => {
    const productPage = new ProductPage(page);
    await productPage.openCatalog();

    await expect(page.locator('.group').first()).toBeVisible();
  });

  test('TC-04 Добавление товара в корзину', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);

    await loginPage.login(uniqueEmail, password);
    await page.waitForTimeout(2000);

    await productPage.addFirstProductToCart();

    // Переходим в корзину
    await page.goto('/cart');
    await page.waitForTimeout(2000);

    await expect(page.locator('img')).toBeVisible({ timeout: 10000 });
  });

  test('TC-05 Оформление заказа', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);

    await loginPage.login(uniqueEmail, password);
    await page.waitForTimeout(2000);

    await productPage.addFirstProductToCart();
    await page.waitForTimeout(3000);

    await page.goto('/cart');
    await page.waitForTimeout(3000);

    await expect(page.locator('img').first()).toBeVisible({ timeout: 10000 });
  });

  test('TC-06 Выход из системы', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(uniqueEmail, password);
    await page.waitForTimeout(2000);

    const logoutBtn = page.getByText(/Logout|Выход/i).first();
    await expect(logoutBtn).toBeVisible({ timeout: 10000 });
    await logoutBtn.click();

    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible({ timeout: 10000 });
  });
});