#!/usr/bin/env node
import crypto from 'node:crypto';
import { base32Encode } from './totp.mjs';

const totpSecret = base32Encode(crypto.randomBytes(20));
const sessionSecret = crypto.randomBytes(32).toString('hex');
const issuer = encodeURIComponent('menno.vg');
const account = encodeURIComponent('admin@menno.vg');
const uri = `otpauth://totp/${issuer}:${account}?secret=${totpSecret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

console.log('\nAdd these two lines to your AppInfra .env file on the server:\n');
console.log(`MENNOVG_ADMIN_TOTP_SECRET=${totpSecret}`);
console.log(`MENNOVG_ADMIN_SESSION_SECRET=${sessionSecret}`);
console.log('\nAdd this TOTP secret or URI to 1Password / Apple Passwords / Google Authenticator:\n');
console.log(`Secret: ${totpSecret}`);
console.log(`URI:    ${uri}\n`);
