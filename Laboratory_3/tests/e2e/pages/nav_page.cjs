const { BaseShopPage } = require('./base_page.cjs');

class TopBarComponent extends BaseShopPage {
  async signOut() {
    const logoutBtn = this.page.getByRole('button', { name: /logout|sign out/i }).or(
      this.page.getByText(/logout|sign out/i)
    );
    await logoutBtn.first().click();
  }
}

module.exports = { TopBarComponent };