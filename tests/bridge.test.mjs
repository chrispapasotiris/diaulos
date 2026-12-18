import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const WASM = 'ui/wasm/diaulos_core_bg.wasm';
const GLUE = 'ui/wasm/diaulos_core.js';
let api = null;

async function core() {
  if (api) return api;
  assert.ok(existsSync(WASM), 'λείπει το wasm, τρέξε node scripts/build-wasm.mjs');
  const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, console, performance, setTimeout, clearTimeout };
  ctx.self = ctx;
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(GLUE, 'utf8'), ctx, { filename: 'glue.js' });
  ctx.__wasmBytes = new Uint8Array(readFileSync(WASM));
  const init = vm.runInContext('wasm_bindgen', ctx);
  await vm.runInContext('wasm_bindgen({ module_or_path: __wasmBytes })', ctx);
  api = init;
  return api;
}

function jpegWithGps() {
  const tiff = [0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08,
    0x00, 0x01, 0x88, 0x25, 0x00, 0x04, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00];
  const exif = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00, ...tiff];
  const len = exif.length + 2;
  return [0xff, 0xd8, 0xff, 0xe1, (len >> 8) & 0xff, len & 0xff, ...exif,
    0xff, 0xda, 0x00, 0x02, 0x11, 0x22, 0xff, 0xd9];
}
const hex = (a) => a.map((b) => b.toString(16).padStart(2, '0')).join('');

test('η ταυτότητα βγαίνει από τον πυρήνα ML-DSA', async () => {
  const c = await core();
  const id = JSON.parse(c.core_identity());
  const bytes = (s) => Buffer.from(s, 'base64').length;
  assert.equal(bytes(id.vk), 1952, 'το δημόσιο κλειδί δεν έχει το μέγεθος ML-DSA-65');
  assert.ok(typeof id.sk === 'string' && id.sk.length > 0, 'κενό μυστικό κλειδί');
  const other = JSON.parse(c.core_identity());
  assert.notEqual(id.vk, other.vk, 'δύο ταυτότητες ίδιες');
  assert.notEqual(id.sk, other.sk, 'δύο μυστικά ίδια');
});

test('το αποτύπωμα είναι SHA3 του κλειδιού, όχι του αναγνωριστικού', async () => {
  const c = await core();
  const id = JSON.parse(c.core_identity());
  const fp = c.core_fingerprint(id.vk);
  assert.equal(fp.length, 35);
  assert.equal(fp.split(' ').length, 4);
  assert.equal(fp, c.core_fingerprint(id.vk));
  const other = JSON.parse(c.core_identity());
  assert.notEqual(fp, c.core_fingerprint(other.vk));
});

test('ο καθαρισμός εικόνας γίνεται στον πυρήνα και αφαιρεί GPS', async () => {
  const c = await core();
  const before = hex(jpegWithGps());
  assert.ok(before.includes('8825'));
  const after = c.core_scrub_jpeg(before);
  assert.equal(after.includes('8825'), false);
  assert.ok(after.startsWith('ffd8'));
  assert.ok(after.endsWith('ffd9'));
});

test('κακό hex απορρίπτεται από τον πυρήνα', async () => {
  const c = await core();
  assert.throws(() => c.core_scrub_jpeg('abc'));
  assert.throws(() => c.core_scrub_jpeg('zzzz'));
});

test('ο Argon2id είναι ντετερμινιστικός και δεμένος στο salt', async () => {
  const c = await core();
  const s1 = '00112233445566778899aabbccddeeff';
  const s2 = 'ffeeddccbbaa99887766554433221100';
  const a = c.core_argon2_hex('δοκιμαστική φράση', s1, 19456, 2, 1);
  assert.equal(a.length, 64);
  assert.equal(a, c.core_argon2_hex('δοκιμαστική φράση', s1, 19456, 2, 1));
  assert.notEqual(a, c.core_argon2_hex('δοκιμαστική φράση', s2, 19456, 2, 1));
});

