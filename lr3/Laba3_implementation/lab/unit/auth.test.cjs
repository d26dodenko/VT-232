const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const backendRequire = createRequire(path.resolve(__dirname, '../../backend/package.json'));
const jwt = backendRequire('jsonwebtoken');
const { protect } = require('../../backend/middleware/authentication');
process.env.JWT_SECRET = 'local-unit-test-secret';
async function invoke(authorization, headers = true) {
  const req = headers ? { headers: { authorization } } : {};
  const result = { status: 200, next: 0 };
  const res = { status(code) { result.status = code; return this; }, json(body) { result.body = body; return this; } };
  await protect(req, res, () => { result.next++; });
  return { ...result, userId: req.userId };
}
test('missing-token: rejects unauthenticated request', async () => {
  const r = await invoke(undefined); assert.equal(r.status, 401); assert.equal(r.body.message, 'Unauthorized'); assert.equal(r.next, 0);
});
test('missing headers: rejects request', async () => { assert.equal((await invoke(undefined, false)).status, 401); });
test('empty bearer: rejects request', async () => { assert.equal((await invoke('Bearer')).status, 401); });
test('valid JWT: sets userId and calls next once', async () => {
  const r = await invoke('Bearer ' + jwt.sign({userId:'unit-user'}, process.env.JWT_SECRET));
  assert.equal(r.userId, 'unit-user'); assert.equal(r.next, 1); assert.equal(r.status, 200);
});
test('malformed token: no next', async () => {
  const r = await invoke('Bearer invalid'); assert.equal(r.status, 401); assert.equal(r.body.message, 'Invalid token'); assert.equal(r.next, 0);
});
test('wrong signature: rejects JWT', async () => { assert.equal((await invoke('Bearer ' + jwt.sign({userId:'x'}, 'other-secret'))).status, 401); });
test('expired token: rejects JWT', async () => { assert.equal((await invoke('Bearer ' + jwt.sign({userId:'x'}, process.env.JWT_SECRET, {expiresIn:-1}))).status, 401); });
test('quality gate demonstration', () => { assert.notEqual(process.env.LAB_DEMO, 'unit-fail', 'Intentional demonstration of failing unit test'); });
