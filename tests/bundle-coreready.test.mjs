import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

function prelude() {
  const b = readFileSync('ui/bundle.js', 'utf8');
  const start = b.indexOf('/* CORE-GLUE-BEGIN */');
  assert.ok(start >= 0, 'δεν υπάρχει πυρήνας στο bundle');
  const fn = b.indexOf('function coreReady()', start);
  assert.ok(fn > start, 'δεν υπάρχει πύλη προς τον πυρήνα');
  const end = b.indexOf('\n}\n', fn) + 3;
  return b.slice(start, end);
}

test('η πύλη του bundle δίνει τις τυλιγμένες συναρτήσεις και όχι δείκτες', async () => {
  const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, console, performance, setTimeout, clearTimeout };
  ctx.self = ctx; ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(prelude(), ctx, { filename: 'prelude.js' });
  const api = await vm.runInContext('coreReady()', ctx);
  const id = JSON.parse(api.core_identity());
  assert.equal(Buffer.from(id.vk, 'base64').length, 1952);
  const fp = api.core_fingerprint(id.vk);
  assert.equal(fp.length, 35);
  const key = api.core_argon2_hex('δοκιμαστική φράση πρόσβασης', '00112233445566778899aabbccddeeff', 19456, 2, 1);
  assert.match(key, /^[0-9a-f]{64}$/);
});
