const nodeBuffer = require('node:buffer');
const fakeSlowBuffer = function (size) {
  return nodeBuffer.Buffer.alloc(size);
};
fakeSlowBuffer.prototype = nodeBuffer.Buffer.prototype;
if (!nodeBuffer.SlowBuffer) {
  Object.defineProperty(nodeBuffer, 'SlowBuffer', {
    value: fakeSlowBuffer,
    configurable: true,
    writable: true
  });
}
if (!globalThis.SlowBuffer) {
  globalThis.SlowBuffer = fakeSlowBuffer;
}

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');

const backendRequire = createRequire(path.resolve(__dirname, '../../backend/package.json'));
const jwt = backendRequire('jsonwebtoken');
const { protect } = require('../../backend/middleware/authentication');

process.env.JWT_SECRET = 'borchenko-lab3-unit-secret';

async function runProtect(authHeader, includeHeaders = true) {
  const req = includeHeaders ? { headers: { authorization: authHeader } } : {};
  const state = { status: 200, nextCalls: 0, body: null };
  const res = {
    status(code) {
      state.status = code;
      return this;
    },
    json(payload) {
      state.body = payload;
      return this;
    }
  };
  await protect(req, res, () => {
    state.nextCalls += 1;
  });
  return { ...state, userId: req.userId };
}

test('rejects request without authorization header', async () => {
  const res = await runProtect(undefined);
  assert.equal(res.status, 401);
  assert.equal(res.nextCalls, 0);
});

test('rejects request when req.headers is undefined', async () => {
  const res = await runProtect(undefined, false);
  assert.equal(res.status, 401);
});

test('rejects empty Bearer token', async () => {
  const res = await runProtect('Bearer ');
  assert.equal(res.status, 401);
});

/*test('accepts valid signed JWT and attaches userId', async () => {
  const token = jwt.sign({ userId: 'student-42' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const res = await runProtect(`Bearer ${token}`);
  assert.equal(res.status, 200);
  assert.equal(res.userId, 'student-42');
  assert.equal(res.nextCalls, 1);
});

test('rejects malformed JWT string', async () => {
  const res = await runProtect('Bearer not-a-jwt');
  assert.equal(res.status, 401);
  assert.equal(res.nextCalls, 0);
});

test('rejects JWT signed with wrong secret', async () => {
  const forged = jwt.sign({ userId: 'student-42' }, 'wrong-secret');
  const res = await runProtect(`Bearer ${forged}`);
  assert.equal(res.status, 401);
});

test('rejects expired JWT token', async () => {
  const expired = jwt.sign({ userId: 'student-42' }, process.env.JWT_SECRET, { expiresIn: -5 });
  const res = await runProtect(`Bearer ${expired}`);
  assert.equal(res.status, 401);
});

test('quality gate switch for unit failure demo', () => {
  assert.notEqual(
    process.env.FORCE_UNIT_FAIL,
    '1',
    'Simulated unit test failure to verify build job is skipped'
  );
});*/