// Μέτρηση κόστους Argon2id ανά πακέτο wasm. Χρήση: node scripts/wasm-bench.mjs <φάκελος>
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const dir = process.argv[2] || 'ui/wasm';
const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, console, performance, setTimeout, clearTimeout };
ctx.self = ctx;
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(join(dir, 'diaulos_core.js'), 'utf8'), ctx);
ctx.__wasmBytes = new Uint8Array(readFileSync(join(dir, 'diaulos_core_bg.wasm')));
await vm.runInContext('wasm_bindgen({ module_or_path: __wasmBytes })', ctx);
const api = vm.runInContext('wasm_bindgen', ctx);
const kb = Math.round(statSync(join(dir, 'diaulos_core_bg.wasm')).size / 1024);
const salt = '00112233445566778899aabbccddeeff';
console.log(dir + ': ' + kb + ' KB');
for (const [m, t, p] of [[65536, 3, 1], [19456, 2, 1]]) {
  const t0 = performance.now();
  api.core_argon2_hex('δοκιμαστική φράση πρόσβασης', salt, m, t, p);
  const ms = Math.round(performance.now() - t0);
  console.log('  argon2id m=' + m + ' t=' + t + ' p=' + p + ' -> ' + ms + ' ms');
}
