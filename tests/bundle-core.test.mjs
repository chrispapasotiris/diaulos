import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

test('το ίδιο το bundle περιέχει ζωντανό πυρήνα και τον καλεί', async () => {
  const bundle = readFileSync('ui/bundle.js', 'utf8');
  const g = /\/\* CORE-GLUE-BEGIN \*\/([\s\S]*?)\/\* CORE-GLUE-END \*\//.exec(bundle);
  assert.ok(g, 'δεν υπάρχει glue μέσα στο bundle');
  const b = /const CORE_B64 = "([A-Za-z0-9+/=]+)";/.exec(bundle);
  assert.ok(b, 'δεν υπάρχουν bytes μέσα στο bundle');
  const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, console, performance, setTimeout, clearTimeout, atob };
  ctx.self = ctx;
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(g[1], ctx, { filename: 'glue.js' });
  ctx.__bytes = new Uint8Array(Buffer.from(b[1], 'base64'));
  await vm.runInContext('wasm_bindgen({ module_or_path: __bytes })', ctx);
  const api = vm.runInContext('wasm_bindgen', ctx);
  const id = JSON.parse(api.core_identity());
  assert.equal(Buffer.from(id.vk, 'base64').length, 1952);
  const fp = api.core_fingerprint(id.vk);
  assert.equal(fp.split(' ').length, 4);
  assert.equal(fp.length, 35);
  assert.ok(bundle.includes('function coreReady()'), 'λείπει η πύλη προς τον πυρήνα');
});
