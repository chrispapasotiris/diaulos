// Ενσωματώνει τον πυρήνα μέσα στο bundle ώστε να ανοίγει και από file://.
// Χωρίς fetch και χωρίς instantiateStreaming: τα bytes είναι ήδη εδώ.
import { readFileSync, writeFileSync } from 'node:fs';

const glue = readFileSync('ui/wasm/diaulos_core.js', 'utf8');
const b64 = readFileSync('ui/wasm/diaulos_core_bg.wasm').toString('base64');
let bundle = readFileSync('ui/bundle.js', 'utf8');
if (bundle.includes('CORE-GLUE-BEGIN')) { console.log('embed-core: ήδη ενσωματωμένο'); process.exit(0); }
const anchor = "'use strict';";
const i = bundle.indexOf(anchor);
if (i < 0) { console.error('embed-core: δεν βρέθηκε η αρχή του bundle'); process.exit(1); }

// Το glue του no-modules κοιτάζει document.currentScript για να μαντέψει διεύθυνση.
// Δεν τη χρειαζόμαστε ποτέ, γιατί περνάμε bytes. Με null παρακάμπτεται το κλαδί.
const guard = 'if (typeof document !== "undefined") { try { document.currentScript = null; } catch (e) { void e; } }\n';

const prelude = '\n/* CORE-GLUE-BEGIN */\n' + guard + glue + '\n/* CORE-GLUE-END */\n'
  + 'const CORE_B64 = "' + b64 + '";\n'
  + 'let __corePromise = null;\n'
  + 'function coreReady() {\n'
  + '  if (__corePromise === null) {\n'
  + '    const bin = atob(CORE_B64);\n'
  + '    const bytes = new Uint8Array(bin.length);\n'
  + '    for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);\n'
  + '    __corePromise = wasm_bindgen({ module_or_path: bytes });\n'
  + '  }\n'
  + '  return __corePromise;\n'
  + '}\n';
bundle = bundle.slice(0, i + anchor.length) + prelude + bundle.slice(i + anchor.length);
writeFileSync('ui/bundle.js', bundle);
console.log('embed-core: πυρήνας μέσα στο bundle, ' + Math.round(b64.length / 1024) + ' KB base64');
