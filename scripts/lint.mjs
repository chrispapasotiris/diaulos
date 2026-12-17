import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const dirs = ['ui/core', 'tests', 'scripts'];
const files = [];
for (const d of dirs) {
  if (!existsSync(d)) continue;
  for (const f of readdirSync(d)) {
    if (f.endsWith('.mjs')) files.push(join(d, f));
  }
}
if (files.length === 0) {
  console.error('lint: δεν βρέθηκαν αρχεία');
  process.exit(1);
}

for (const f of files) {
  execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
}

const forbidden = ['document.', 'window.', 'fetch(', 'localStorage', 'innerHTML', 'XMLHttpRequest'];
let bad = 0;
for (const f of files.filter((p) => p.startsWith('ui/core'))) {
  const src = readFileSync(f, 'utf8');
  for (const token of forbidden) {
    if (src.includes(token)) {
      console.error(`lint: ${f} περιέχει ${token} — η καθαρή λογική δεν αγγίζει DOM/δίκτυο/storage`);
      bad += 1;
    }
  }
}
if (bad > 0) process.exit(1);
console.log(`lint: ${files.length} αρχεία εντάξει`);
