const { BaseShopPage, BACKEND_ORIGIN } = require('./base_page.cjs');

class RegistrationScreen extends BaseShopPage {
  async submitRegistration(user) {
    await this.openRoute('/signup');
    await this.page.locator('input[name="name"], input[placeholder*="name" i]').first().fill(user.name);
    await this.page.locator('input[type="email"], input[name="email"]').first().fill(user.email);
    await this.page.locator('input[type="password"], input[name="password"]').first().fill(user.password);
    await this.page.locator('button[type="submit"]').first().click();
  }
}

class SignInScreen extends BaseShopPage {
  async submitCredentials(email, password) {
    await this.openRoute('/login');
    await this.page.locator('input[type="email"], input[name="email"]').first().fill(email);
    await this.page.locator('input[type="password"], input[name="password"]').first().fill(password);
    await this.page.locator('button[type="submit"]').first().click();
  }
  async waitUntilSignedIn() {
    await this.page.waitForFunction(
      () => !!localStorage.getItem('token') && !!localStorage.getItem('userId')
    );

    await this.page.waitForURL((url) => url.pathname === '/', { timeout: 15_000 });
  }
}


async function provisionUserViaApi(request, user) {
  const response = await request.post(
    `${BACKEND_ORIGIN}/api/users/register`,
    {
        data: { name: user.name, fullName: user.name, email: user.email, password: user.password }
    }
  );
  if (!response.ok()) {
    const body = await response.text();
    throw new Error(`Failed to provision user: ${response.status()} ${body}`);
  }
  return user;
}


module.exports = { RegistrationScreen, SignInScreen, provisionUserViaApi };