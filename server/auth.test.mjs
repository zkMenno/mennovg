// Ponytail audit #5: the admin login must keep failing closed. Run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { base32Encode, generateTotp, signSession, verifySession, verifyTotp } from './totp.mjs';
import { getClientIp } from './client-ip.mjs';

const SECRET = base32Encode(Buffer.from('test-secret-1234567890'));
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
