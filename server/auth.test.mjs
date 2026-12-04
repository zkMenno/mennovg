// Admin auth + HTTP server tests. Run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { base32Encode, generateTotp, signSession, verifySession, verifyTotp } from './totp.mjs';
import { getClientIp } from './client-ip.mjs';
import { createApp } from './index.mjs';

const SECRET = base32Encode(Buffer.from('test-secret-1234567890'));
const SESSION_SECRET = 'test-session-secret-0123456789abcdef';
const STEP = 30_000;

test('TOTP: current code passes, a code two steps old fails', () => {
  assert.equal(verifyTotp(generateTotp(SECRET), SECRET, 1), true);
  const stale = generateTotp(SECRET, 0, Date.now() - 2 * STEP);
  // A stale code can collide with a valid one by chance (1 in 10^6 per step); skip that case.
  const valid = [-1, 0, 1].map((d) => generateTotp(SECRET, d));
  if (!valid.includes(stale)) assert.equal(verifyTotp(stale, SECRET, 1), false);
});

test('TOTP: junk input fails', () => {
  for (const bad of ['', '12345', '1234567', 'abcdef', '12 34 5x']) {
    assert.equal(verifyTotp(bad, SECRET, 1), false);
  }
  assert.equal(verifyTotp(generateTotp(SECRET), '', 1), false);
});

test('session: valid token passes, tampered / wrong-secret / expired fail', () => {
  const token = signSession('s3cret', 60);
  assert.equal(verifySession(token, 's3cret'), true);
  assert.equal(verifySession(token, 'other'), false);
  const [exp, nonce, sig] = token.split('.');
  assert.equal(verifySession(`${Number(exp) + 999}.${nonce}.${sig}`, 's3cret'), false);
  const flipped = sig.slice(0, -1) + (sig.endsWith('A') ? 'B' : 'A');
  assert.equal(verifySession(`${exp}.${nonce}.${flipped}`, 's3cret'), false);
  assert.equal(verifySession(signSession('s3cret', -10), 's3cret'), false);
  assert.equal(verifySession('not-a-token', 's3cret'), false);
});

test('client IP: forged X-Forwarded-For is ignored from the internet, trusted from Caddy', () => {
  const req = (remoteAddress, xff) => ({ socket: { remoteAddress }, headers: xff ? { 'x-forwarded-for': xff } : {} });
  assert.equal(getClientIp(req('203.0.113.9', '1.2.3.4')), '203.0.113.9');
  assert.equal(getClientIp(req('172.18.0.2', '6.6.6.6, 198.51.100.7')), '198.51.100.7');
  assert.equal(getClientIp(req('::ffff:10.0.0.5', '198.51.100.7')), '198.51.100.7');
  assert.equal(getClientIp(req('172.18.0.2')), '172.18.0.2');
});

async function withTestServer(fn) {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'mennovg-test-'));
  const distDir = path.join(tmp, 'dist');
  const dataDir = path.join(tmp, 'data');
  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(
    path.join(distDir, 'index.html'),
    '<!doctype html><html><head><!-- SEO_HEAD_START --><title>old</title><!-- SEO_HEAD_END --></head><body>ok</body></html>',
  );
  await fs.writeFile(path.join(distDir, 'llms.txt'), '# Menno\n');
  const server = createApp({
    distDir,
    dataDir,
    totpSecret: SECRET,
    sessionSecret: SESSION_SECRET,
    secureCookie: false,
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await fn(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tmp, { recursive: true, force: true });
  }
}

test('HTTP: malformed URI returns 400 and malformed cookie does not 500', async () => {
  await withTestServer(async (base) => {
    const badUri = await fetch(`${base}/%E0%A4%A`);
    assert.equal(badUri.status, 400);

    const badCookie = await fetch(`${base}/api/admin/me`, { headers: { Cookie: 'mennovg_admin=%ZZ; other=%E0' } });
    assert.equal(badCookie.status, 200);
    assert.deepEqual(await badCookie.json(), { authenticated: false, configured: true });
  });
});

test('HTTP: bad JSON returns 400 and login rate limits after 5 failures', async () => {
  await withTestServer(async (base) => {
    const badJson = await fetch(`${base}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-json',
    });
    assert.equal(badJson.status, 400);

    for (let i = 0; i < 5; i++) {
      const r = await fetch(`${base}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.42' },
        body: JSON.stringify({ code: '000000' }),
      });
      assert.equal(r.status, 401);
    }
    const blocked = await fetch(`${base}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '198.51.100.42' },
      body: JSON.stringify({ code: generateTotp(SECRET) }),
    });
    assert.equal(blocked.status, 429);
  });
});

test('HTTP: authenticated content save handles $& safely and rejects non-HTTP canonical URLs', async () => {
  await withTestServer(async (base) => {
    const unauth = await fetch(`${base}/api/admin/content`, { method: 'PUT', body: '{}' });
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${base}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: generateTotp(SECRET) }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];

    const saveRes = await fetch(`${base}/api/admin/content`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        seo: {
          title: 'Price $& and $$ safe',
          canonical: 'javascript:alert(1)',
        },
      }),
    });
    assert.equal(saveRes.status, 200);

    const html = await (await fetch(`${base}/`)).text();
    assert.ok(html.includes('<title>Price $&amp; and $$ safe</title>'));
    assert.ok(html.includes('href="https://menno.vg/"'));
    assert.ok(!html.includes('javascript:alert'));
  });
});

test('HTTP: upload endpoint validates PNG magic bytes and serves uploaded file with nosniff', async () => {
  await withTestServer(async (base) => {
    const loginRes = await fetch(`${base}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: generateTotp(SECRET) }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];

    const badUpload = await fetch(`${base}/api/admin/upload?slot=favicon-32`, {
      method: 'POST',
      headers: { Cookie: cookie },
      body: Buffer.from('not a png'),
    });
    assert.equal(badUpload.status, 400);

    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const okUpload = await fetch(`${base}/api/admin/upload?slot=favicon-32`, {
      method: 'POST',
      headers: { Cookie: cookie },
      body: pngHeader,
    });
    assert.equal(okUpload.status, 200);

    const served = await fetch(`${base}/uploads/favicon-32.png`);
    assert.equal(served.status, 200);
    assert.equal(served.headers.get('x-content-type-options'), 'nosniff');
  });
});
