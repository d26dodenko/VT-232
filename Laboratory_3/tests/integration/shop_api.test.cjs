const { test } = require('node:test');
const assert = require('node:assert/strict');
const { SAMPLE_ITEM, buildCandidateUser } = require('../support/test_data.cjs');

const API = (
  process.env.API_URL || 'https://edgistify-assignment.vercel.app/api'
).replace(/\/+$/, '');

async function call(path, { method = 'GET', token, data } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: data === undefined ? undefined : JSON.stringify(data)
  });
  let body = null;
  try { body = await res.json(); } catch { /* пустое тело */ }
  return { status: res.status, ok: res.ok, body };
}

async function register(u) {
  const r = await call('/users/register', {
    method: 'POST',
    data: { name: u.name, fullName: u.name, email: u.email, password: u.password }
  });
  assert.ok([200, 201].includes(r.status), `register status ${r.status}`);
  return r;
}

async function login(u) {
  const r = await call('/users/login', {
    method: 'POST',
    data: { email: u.email, password: u.password }
  });
  assert.equal(r.status, 200);
  return r.body;
}

async function pickProduct() {
  const r = await call('/products');
  assert.ok(r.ok, 'catalog must respond 200');
  assert.ok(Array.isArray(r.body) && r.body.length > 0, 'catalog must not be empty');
  return r.body.find((p) => p.title === SAMPLE_ITEM) || r.body[0];
}

test('INT-01: registration and JWT login', async () => {
  const u = buildCandidateUser();
  await register(u);
  const body = await login(u);
  assert.ok(body.token, 'JWT token must be issued');
  assert.ok(body.userId, 'userId must be returned');
});

test('INT-02: duplicate registration rejected', async () => {
  const u = buildCandidateUser();
  await register(u);
  const r = await call('/users/register', {
    method: 'POST',
    data: { name: u.name, fullName: u.name, email: u.email, password: u.password }
  });
  assert.equal(r.status, 400);
});

test('INT-03: wrong password rejected', async () => {
  const u = buildCandidateUser();
  await register(u);
  const r = await call('/users/login', {
    method: 'POST',
    data: { email: u.email, password: 'WrongPassword#000' }
  });
  assert.equal(r.status, 401);
});

test('INT-04: catalog and single product', async () => {
  const p = await pickProduct();
  const detail = await call(`/products/${p._id}`);
  assert.ok(detail.ok);
  assert.equal(detail.body.title, p.title);
});

test('INT-05: cart requires authentication', async () => {
  const r = await call('/cart');
  assert.equal(r.status, 401);
});

test('INT-06: cart and order persist in database', async () => {
  const u = buildCandidateUser();
  await register(u);
  const { token, userId } = await login(u);
  const p = await pickProduct();

  // двухсхемный payload: img1 (Vercel-стенд) + images (repo-бекенд)
  const item = {
    userId,
    productId: p._id,
    img1: p.images[0],
    images: p.images,
    title: p.title,
    price: p.price,
    quantity: 1,
    size: (p.sizes && p.sizes[0]) || p.size || 'M'
  };

  const add = await call('/cart/add', { method: 'POST', token, data: item });
  assert.ok([200, 201].includes(add.status), `cart add status ${add.status}`);

  const cart = await call('/cart', { token });
  assert.ok(cart.ok);
  assert.ok(cart.body.some((x) => x.title === p.title), 'added item must persist in cart');

  const order = await call('/orders/create', {
    method: 'POST',
    token,
    data: {
      products: [item],
      totalPrice: p.price,
      shippingAddress: 'Test Address, Test City, 12345'
    }
  });
  assert.ok([200, 201].includes(order.status), `order create status ${order.status}`);

  const orders = await call('/orders/get', { token });
  assert.ok(orders.ok);
  assert.ok(
    orders.body.some((o) => Math.abs(Number(o.totalPrice) - Number(p.price)) < 0.01),
    'created order must persist and be readable'
  );
});