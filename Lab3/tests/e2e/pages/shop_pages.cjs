const { BaseShopPage } = require('./base_page.cjs');

class CatalogScreen extends BaseShopPage {
  async openCatalog() {
    await this.openRoute('/products');
    await this.page.getByRole('heading', { name: 'Products' }).waitFor();
    await this.page.getByRole('button', { name: /add cart/i }).first().waitFor();
  }

  async searchByQuery(query) {
    const searchBox = this.page.locator(
      'input[type="search"], input[placeholder*="search" i], input[name="search"], input[name="query"]'
    );
    if ((await searchBox.count()) === 0) {
      throw new Error('Search field is missing in Catalog UI');
    }
    await searchBox.first().fill(query);
    await searchBox.first().press('Enter');
  }

  async addItemToBag() {
    await this.page.getByRole('button', { name: /add cart/i }).first().click();
    await this.page.getByText(/added to cart/i).first().waitFor({ timeout: 10_000 });
  }
}

class BagScreen extends BaseShopPage {
  async openBag() {
    await this.page.getByRole('link', { name: 'Cart', exact: true }).first().click();
    await this.page.getByRole('heading', { name: 'Your Cart' }).waitFor();
    if (await this.page.getByText('Your cart is empty').count()) {
      throw new Error('Cart is empty after add-to-cart step');
    }
  }

  async proceedToCheckout() {
    await this.page.getByRole('button', { name: /proceed to checkout/i }).click();
    await this.page.getByRole('heading', { name: 'Checkout' }).waitFor();
  }
}

class OrderScreen extends BaseShopPage {
  async confirmOrder(user) {
    // КЛЮЧЕВОЕ: ждём, пока Checkout догрузит корзину и Total станет ненулевым.
    // Иначе submit уйдёт с пустым cartItems и UI откажет тостом "Your cart is empty!"
    await this.page.getByText(/Total:\s*\$\s*[1-9]/).first().waitFor({ timeout: 10_000 });

    await this.page.locator('input[name="firstName"]').fill('Test');
    await this.page.locator('input[name="lastName"]').fill('User');
    await this.page.locator('input[name="email"]').fill(user.email);
    await this.page.locator('input[name="address"]').fill('1 Test Street');
    await this.page.locator('input[name="city"]').fill('Moscow');
    await this.page.locator('input[name="pinCode"]').fill('101000');

    const errorToast = this.page.locator('.Toastify__toast--error').first();
    const apiOutcome = this.page
      .waitForResponse((r) => r.url().includes('/orders/create'), { timeout: 15_000 })
      .then(async (r) => ({ kind: 'api', status: r.status(), body: await r.text() }));
    const uiError = errorToast
      .waitFor({ timeout: 15_000 })
      .then(async () => ({ kind: 'toast', text: await errorToast.innerText() }));

    await this.page.getByRole('button', { name: /place order/i }).click();

    const outcome = await Promise.race([apiOutcome, uiError]);
    if (outcome.kind === 'toast') {
      throw new Error(`Order blocked by UI toast: ${outcome.text}`);
    }
    if (outcome.status >= 400) {
      throw new Error(`Order API failed ${outcome.status}: ${outcome.body}`);
    }
    await this.page.waitForURL(/\/placed/, { timeout: 15_000 });
  }
}

module.exports = { CatalogScreen, BagScreen, OrderScreen };