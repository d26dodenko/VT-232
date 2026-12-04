const FRONTEND_ORIGIN = (
  process.env.APP_URL || 'http://localhost:5173'
).replace(/\/$/, '');

// Живой demo-бекенд автора — источник правды по умолчанию
const LIVE_BACKEND_ORIGIN = 'https://edgistify-assignment.vercel.app';

const BACKEND_ORIGIN = (
  process.env.API_URL || LIVE_BACKEND_ORIGIN
).replace(/\/$/, '');

// Локальный backend используется ТОЛЬКО в режиме USE_LOCAL_API=1
const LOCAL_BACKEND_ORIGIN = (
  process.env.LOCAL_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

class BaseShopPage {
  constructor(page) {
    this.page = page;
  }

  async bindLocalApi() {
    await this.page.route('**/*', async (route) => {
      const requestUrl = new URL(route.request().url());
      if (
        requestUrl.hostname.endsWith('vercel.app') &&
        requestUrl.pathname.startsWith('/api/')
      ) {
        const targetUrl = new URL(
          requestUrl.pathname + requestUrl.search,
          LOCAL_BACKEND_ORIGIN
        );
        const response = await route.fetch({ url: targetUrl.toString() });
        await route.fulfill({ response });
        return;
      }
      await route.continue();
    });
  }

  async openRoute(routePath) {
    const normalizedPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
    await this.page.goto(`${FRONTEND_ORIGIN}${normalizedPath}`, {
      waitUntil: 'domcontentloaded'
    });
  }
}

module.exports = { BaseShopPage, FRONTEND_ORIGIN, BACKEND_ORIGIN };