// Χτίζει το πακέτο wasm που φορτώνει η διεπαφή. Απαιτεί wasm-pack.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';

try {
  execFileSync('wasm-pack', ['build', 'rust/diaulos-core', '--release', '--target', 'no-modules', '--out-dir', '../../ui/wasm'], { stdio: 'pipe' });
} catch (e) {
  console.error('build-wasm: απέτυχε το wasm-pack. ' + (e.stderr ? e.stderr.toString().slice(-400) : e.message));
  process.exit(1);
}
const need = ['ui/wasm/diaulos_core_bg.wasm', 'ui/wasm/diaulos_core.js'];
for (const f of need) if (!existsSync(f)) { console.error('build-wasm: λείπει ' + f); process.exit(1); }
const kb = Math.round(statSync(need[0]).size / 1024);
console.log('build-wasm: πακέτο έτοιμο, ' + kb + ' KB');
