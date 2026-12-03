const {expect} = require('@playwright/test');
const {API,PRODUCT,user} = require('./data.cjs');
// Transport-only redirect: forward original method/body/auth to real local API.
// Never send test users or orders to the public deployment. No mock responses.
async function redirectAPI(page) {
  await page.route(/vercel\.app|onrender\.com|herokuapp\.com/, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const newUrl = `http://localhost:5000${url.pathname}${url.search}`;
    await route.continue({ url: newUrl });
  });
}
class SignupPage {
  constructor(page){this.page=page;}
  async register(u){const p=this.page;await p.goto('/signup');await p.getByPlaceholder('Name',{exact:true}).fill(u.fullName);await p.getByPlaceholder('Email').fill(u.email);await p.getByPlaceholder('Password').fill(u.password);const result=p.waitForResponse(r=>r.url().includes('/api/users/register')&&r.request().method()==='POST');await p.getByRole('button',{name:'Sign Up'}).click();expect((await result).status()).toBe(200);await expect(p).toHaveURL(/\/login$/);}
}
class LoginPage {
  constructor(page){this.page=page;}
  async login(u){const p=this.page;await p.goto('/login');await p.locator('input[type=email]').fill(u.email);await p.locator('input[type=password]').fill(u.password);const result=p.waitForResponse(r=>r.url().includes('/api/users/login')&&r.request().method()==='POST');await p.getByRole('button',{name:'Login',exact:true}).click();expect((await result).status()).toBe(200);await expect(p).toHaveURL(/\/$/);await expect.poll(()=>p.evaluate(()=>localStorage.getItem('token'))).toBeTruthy();}
}
class ProductsPage {
  constructor(page){this.page=page;}
  async open(){await this.page.goto('/products');await expect(this.page.getByRole('heading',{name:PRODUCT,exact:true})).toBeVisible();}
  async search(query){const input=this.page.locator('input[type=search],input[placeholder*="search" i],input[aria-label*="search" i]').first();await expect(input,'Catalog must have a search control').toBeVisible();await input.fill(query);}
  async add(){const card=this.page.locator('div.group').filter({has:this.page.getByRole('heading',{name:PRODUCT,exact:true})});await card.locator('select').selectOption('M');const result=this.page.waitForResponse(r=>r.url().includes('/api/cart/add')&&r.request().method()==='POST');await card.getByRole('button',{name:'Add Cart'}).click();expect((await result).status()).toBe(201);}
}
class CartPage {
  constructor(page){this.page=page;}
  async open(){await this.page.goto('/cart');await expect(this.page.getByRole('heading',{name:PRODUCT,exact:true})).toBeVisible();await expect(this.page.getByText('Qty: 1',{exact:true})).toBeVisible();}
  async checkout(){await this.page.getByRole('button',{name:'Proceed to Checkout'}).click();await expect(this.page).toHaveURL(/\/checkout$/);}
}
class CheckoutPage {
  constructor(page){this.page=page;}
  async submit(u){const p=this.page;await expect(p.getByText(/Total:/)).toContainText('25');const fields={firstName:'Lab',lastName:'Tester',email:u.email,address:'Test Address',city:'Test City',pinCode:'12345'};for(const [name,value] of Object.entries(fields))await p.locator(`input[name=${name}]`).fill(value);const result=p.waitForResponse(r=>r.url().includes('/api/orders/create')&&r.request().method()==='POST');await p.getByRole('button',{name:'Place Order'}).click();expect((await result).status()).toBe(201);await expect(p).toHaveURL(/\/placed$/);await expect(p.getByRole('heading',{name:'Order Placed Successfully!'})).toBeVisible();await expect(p.getByText(PRODUCT,{exact:true})).toBeVisible();}
}
class NavbarPage {
  constructor(page) {
    this.page = page;
  }

  async logout() {
    await this.page.getByRole('button', {
      name: 'Logout',
      exact: true
    }).click();

    await expect(this.page).toHaveURL(/\/login$/);

    await expect.poll(() =>
      this.page.evaluate(() => localStorage.getItem('token'))
    ).toBeNull();

    await expect(
      this.page.getByRole('navigation').getByRole('link', {
        name: 'Login',
        exact: true
      })
    ).toBeVisible();
  }
}
async function createUser(request){const u=user();const res=await request.post(API+'/users/register',{data:u});expect(res.status()).toBe(200);return u;}
module.exports={redirectAPI,SignupPage,LoginPage,ProductsPage,CartPage,CheckoutPage,NavbarPage,createUser};
