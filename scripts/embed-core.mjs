// Ενσωματώνει τον πυρήνα στο bundle για άνοιγμα και από file://.
// Η αποτυχία φόρτωσης δεν επιτρέπεται να σκοτώσει τη δέσμευση των handlers.
import { readFileSync, writeFileSync } from 'node:fs';

let glue = readFileSync('ui/wasm/diaulos_core.js', 'utf8');
const b64 = readFileSync('ui/wasm/diaulos_core_bg.wasm').toString('base64');
let bundle = readFileSync('ui/bundle.js', 'utf8');
if (bundle.includes('CORE-GLUE-BEGIN')) { console.log('embed-core: ήδη ενσωματωμένο'); process.exit(0); }
const anchor = "'use strict';";
const i = bundle.indexOf(anchor);
if (i < 0) { console.error('embed-core: δεν βρέθηκε η αρχή του bundle'); process.exit(1); }

glue = glue.replace(/\b(let|var)\s+wasm_bindgen\b/, 'wasm_bindgen');

const head = 'var wasm_bindgen;\n(function () {\ntry {\n'
  + 'if (typeof document !== "undefined") { try { document.currentScript = null; } catch (e) { void e; } }\n';
const tail = '\n} catch (e) { globalThis.__coreLoadError = e; }\n})();\n';

const decoder = `const CORE_B64 = "${b64}";
const B64T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function coreBytes() {
  const s = CORE_B64;
  const pad = s.endsWith('==') ? 2 : (s.endsWith('=') ? 1 : 0);
  const out = new Uint8Array((s.length / 4) * 3 - pad);
  let o = 0;
  for (let k = 0; k < s.length; k += 4) {
    const a = B64T.indexOf(s[k]), b = B64T.indexOf(s[k + 1]);
    const c = B64T.indexOf(s[k + 2]), d = B64T.indexOf(s[k + 3]);
    const n = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d);
    out[o++] = (n >> 16) & 255;
    if (c >= 0) out[o++] = (n >> 8) & 255;
    if (d >= 0) out[o++] = n & 255;
  }
  return out;
}
function coreFail(msg) {
  if (typeof window !== 'undefined' && window.__diaulosError) window.__diaulosError(msg);
  return new Error(msg);
}
let __corePromise = null;
globalThis.__coreReadyProbe = function () { return coreReady(); };
function coreReady() {
  if (typeof wasm_bindgen !== 'function') {
    const why = globalThis.__coreLoadError ? globalThis.__coreLoadError.message : 'άγνωστη αιτία';
    throw coreFail('Ο πυρήνας δεν φορτώθηκε: ' + why);
  }
  if (__corePromise === null) {
    __corePromise = wasm_bindgen({ module_or_path: coreBytes() }).then(function () { return wasm_bindgen; }).catch(function (e) {
      __corePromise = null;
      throw coreFail('Ο πυρήνας δεν ξεκίνησε: ' + (e && e.message ? e.message : String(e)));
    });
  }
  return __corePromise;
}
`;
const prelude = '\n/* CORE-GLUE-BEGIN */\n' + head + glue + tail + '\n/* CORE-GLUE-END */\n' + decoder;
bundle = bundle.slice(0, i + anchor.length) + prelude + bundle.slice(i + anchor.length);
writeFileSync('ui/bundle.js', bundle);
console.log('embed-core: πυρήνας μέσα στο bundle, ' + Math.round(b64.length / 1024) + ' KB base64');
