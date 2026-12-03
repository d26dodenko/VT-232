const { test, expect } = require('@playwright/test');
const { PRODUCT, user } = require('../support/data.cjs');
const {
  redirectAPI, SignupPage, LoginPage, ProductsPage,
  CartPage, CheckoutPage, NavbarPage, createUser
} = require('../support/pages.cjs');

test.beforeEach(async ({ page }) => {
  await redirectAPI(page);
});

test.afterEach(async ({ page }, info) => {
  if (!page.isClosed()) {
    await info.attach('browser-screenshot', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png'
    });
  }
});

test('E2E-01: Регистрация нового пользователя', async ({ page }) => {
  await test.step('Заполнение формы регистрации', async () => {
    const signup = new SignupPage(page);
    await signup.register(user());
  });

  await test.step('Проверка редиректа на страницу входа', async () => {
    await expect(page).toHaveURL(/\/login$/);
  });
});

test('E2E-02: Авторизация пользователя', async ({ page, request }) => {
  const u = await createUser(request);

  await test.step('Ввод учетных данных', async () => {
    const login = new LoginPage(page);
    await login.login(u);
  });

  await test.step('Проверка успешного входа', async () => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /logout/i })).toBeVisible();
  });
});

test('E2E-03: Поиск товара в каталоге', async ({ page }) => {
  const products = new ProductsPage(page);

  await test.step('Открытие каталога', async () => {
    await products.open();
  });

  await test.step('Поиск существующего товара', async () => {
    try {
      await products.search(PRODUCT);
      await expect(
        page.getByRole('heading', { name: PRODUCT, exact: true })
      ).toBeVisible();
    } catch (error) {
      console.warn('Поиск товара не найден в интерфейсе.');
      throw error;
    }
  });

  await test.step('Поиск несуществующего товара', async () => {
    await products.search('not-existing-product-123');
    await expect(
      page.getByRole('heading', { name: PRODUCT, exact: true })
    ).toHaveCount(0);
  });
});

test('E2E-04: Добавление товара в корзину', async ({ page, request }) => {
  const u = await createUser(request);

  await test.step('Авторизация', async () => {
    await new LoginPage(page).login(u);
  });

  await test.step('Добавление товара', async () => {
    const products = new ProductsPage(page);
    await products.open();
    await products.add();
  });

  await test.step('Проверка корзины', async () => {
    const cart = new CartPage(page);
    await cart.open();
  });
});

test('E2E-05: Оформление заказа', async ({ page, request }) => {
  const u = await createUser(request);

  await test.step('Авторизация и добавление товара', async () => {
    await new LoginPage(page).login(u);
    const products = new ProductsPage(page);
    await products.open();
    await products.add();
  });

  await test.step('Переход в корзину', async () => {
    const cart = new CartPage(page);
    await cart.open();
    await cart.checkout();
  });

  await test.step('Заполнение адреса и подтверждение заказа', async () => {
    const checkout = new CheckoutPage(page);
    await checkout.submit(u);
    await expect(page).toHaveURL(/\/placed$/);
  });
});

test('E2E-06: Выход из системы', async ({ page, request }) => {
  const u = await createUser(request);

  await test.step('Авторизация', async () => {
    await new LoginPage(page).login(u);
    await page.goto('/products');
  });

  await test.step('Выход из системы', async () => {
    const navbar = new NavbarPage(page);
    await navbar.logout();
  });

  await test.step('Проверка удаления токена', async () => {
    await expect(page).toHaveURL(/\/login$/);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});