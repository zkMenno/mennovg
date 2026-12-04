import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { base32Encode, generateTotp, signSession, verifySession, verifyTotp } from './totp.mjs';

const SECRET = base32Encode(crypto.randomBytes(20));
const SESSION_SECRET = crypto.randomBytes(32).toString('hex');

test('current TOTP code passes', () => {
  assert.equal(verifyTotp(generateTotp(SECRET), SECRET, 1), true);
});

test('TOTP code from 2 steps ago fails (window is 1 step)', () => {
  const old = generateTotp(SECRET, -2);
  // Skip the ~1-in-a-million case where the old code equals one inside the window.
  const inWindow = [-1, 0, 1].map((d) => generateTotp(SECRET, d));
  if (inWindow.includes(old)) return;
  assert.equal(verifyTotp(old, SECRET, 1), false);
});

test('valid session passes', () => {
  assert.equal(verifySession(signSession(SESSION_SECRET, 60), SESSION_SECRET), true);
});

test('tampered session fails', () => {
  const token = signSession(SESSION_SECRET, 60);
  const [exp, nonce, sig] = token.split('.');
  // Push the expiry out a year without re-signing.
  assert.equal(verifySession(`${Number(exp) + 31_536_000}.${nonce}.${sig}`, SESSION_SECRET), false);
  // Flip one character of the signature.
  const flipped = sig.slice(0, -1) + (sig.endsWith('A') ? 'B' : 'A');
  assert.equal(verifySession(`${exp}.${nonce}.${flipped}`, SESSION_SECRET), false);
  // Signed with a different secret.
  assert.equal(verifySession(token, `${SESSION_SECRET}x`), false);
});

test('expired session fails', () => {
  assert.equal(verifySession(signSession(SESSION_SECRET, -10), SESSION_SECRET), false);
});
