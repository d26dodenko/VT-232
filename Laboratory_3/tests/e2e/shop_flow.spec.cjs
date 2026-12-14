const { test, expect } = require('@playwright/test');
const { SAMPLE_ITEM, buildCandidateUser } = require('../support/test_data.cjs');
const { BaseShopPage } = require('./pages/base_page.cjs');
const { RegistrationScreen, SignInScreen, provisionUserViaApi } = require('./pages/auth_pages.cjs');
const { CatalogScreen, BagScreen, OrderScreen } = require('./pages/shop_pages.cjs');
const { TopBarComponent } = require('./pages/nav_page.cjs');

test.beforeEach(async ({ page }) => {
  if (process.env.USE_LOCAL_API === '1') {
    await new BaseShopPage(page).bindLocalApi();
  }
});

test.afterEach(async ({ page }, testInfo) => {
  if (!page.isClosed()) {
    await testInfo.attach('final-page-state', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png'
    });
  }
});

test('E2E-01: Регистрация нового аккаунта', async ({ page }) => {
  const candidate = buildCandidateUser();
  await test.step('Отправка формы регистрации', async () => {
    await new RegistrationScreen(page).submitRegistration(candidate);
  });
  await test.step('Проверка перехода на страницу входа', async () => {
    await expect(page).toHaveURL(/\/login$/);
  });
});

test('E2E-02: Вход существующего пользователя', async ({ page, request }) => {
  const user = await provisionUserViaApi(request, buildCandidateUser());
  await test.step('Ввод логина и пароля', async () => {
    await new SignInScreen(page).submitCredentials(user.email, user.password);
  });
  await test.step('Проверка редиректа и кнопки выхода', async () => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /logout/i })).toBeVisible();
  });
});

test('E2E-03: Поиск товара в каталоге', async ({ page }) => {
  const catalog = new CatalogScreen(page);
  await test.step('Открытие страницы каталога', async () => {
    await catalog.openCatalog();
  });
  await test.step('Поиск товара по названию', async () => {
    await catalog.searchByQuery(SAMPLE_ITEM);
    await expect(page.getByText(SAMPLE_ITEM, { exact: false }).first()).toBeVisible();
  });
});

test('E2E-04: Добавление товара в корзину', async ({ page, request }) => {
  const user = await provisionUserViaApi(request, buildCandidateUser());
  await new SignInScreen(page).submitCredentials(user.email, user.password);
  await new SignInScreen(page).waitUntilSignedIn();

  await test.step('Открытие каталога и добавление товара', async () => {
    const catalog = new CatalogScreen(page);
    await catalog.openCatalog();
    await catalog.addItemToBag();
  });

  await test.step('Переход в корзину', async () => {
    await new BagScreen(page).openBag();
    await expect(page).toHaveURL(/\/cart/);
  });
});

test('E2E-05: Оформление заказа', async ({ page, request }) => {
  const user = await provisionUserViaApi(request, buildCandidateUser());
  await new SignInScreen(page).submitCredentials(user.email, user.password);
  await new SignInScreen(page).waitUntilSignedIn();

  await test.step('Добавление товара и переход к оформлению', async () => {
    const catalog = new CatalogScreen(page);
    await catalog.openCatalog();
    await catalog.addItemToBag();
    const bag = new BagScreen(page);
    await bag.openBag();
    await bag.proceedToCheckout();
  });

  await test.step('Подтверждение заказа', async () => {
    await new OrderScreen(page).confirmOrder(user);
    await expect(page).toHaveURL(/\/placed/);
  });
});

test('E2E-06: Выход из аккаунта и очистка токена', async ({ page, request }) => {
  const user = await provisionUserViaApi(request, buildCandidateUser());
  await new SignInScreen(page).submitCredentials(user.email, user.password);
  await new SignInScreen(page).waitUntilSignedIn();
  await new BaseShopPage(page).openRoute('/products');

  await test.step('Нажатие кнопки выхода', async () => {
    await new TopBarComponent(page).signOut();
  });

  await test.step('Проверка редиректа на /login и удаления JWT', async () => {
    await expect(page).toHaveURL(/\/login$/);
    const savedToken = await page.evaluate(() => localStorage.getItem('token'));
    expect(savedToken).toBeNull();
  });
});

test('E2E-07: Отказ при входе с неверным паролем', async ({ page, request }) => {
  const user = await provisionUserViaApi(request, buildCandidateUser());
  await new SignInScreen(page).submitCredentials(user.email, 'WrongPassword#000');
  await expect(page).toHaveURL(/\/login$/);
});