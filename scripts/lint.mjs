import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const dirs = ['ui/core', 'ui', 'tests', 'scripts'];
const files = new Set();
for (const d of dirs) {
  if (existsSync(d) === false) continue;
  for (const f of readdirSync(d)) {
    if (f.endsWith('.mjs')) files.add(join(d, f));
  }
}
if (files.size === 0) {
  console.error('lint: δεν βρέθηκαν αρχεία');
  process.exit(1);
}
for (const f of files) {
  execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
}
const forbidden = ['document.', 'window.', 'fetch(', 'localStorage', 'innerHTML', 'XMLHttpRequest'];
const corePrefix = join('ui', 'core');
let bad = 0;
for (const f of files) {
  if (f.startsWith(corePrefix) === false) continue;
  const src = readFileSync(f, 'utf8');
  for (const token of forbidden) {
    if (src.includes(token)) {
      console.error('lint: ' + f + ' περιέχει ' + token + ' — η καθαρή λογική δεν αγγίζει DOM/δίκτυο/storage');
      bad += 1;
    }
  }
}
if (bad > 0) process.exit(1);
console.log('lint: ' + files.size + ' αρχεία εντάξει');
