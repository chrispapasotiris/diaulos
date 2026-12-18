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

// Η καθαρή λογική δεν αγγίζει DOM, δίκτυο ή storage.
const coreOnly = ['document.', 'window.', 'fetch(', 'localStorage', 'innerHTML', 'XMLHttpRequest'];
// Ισχύουν σε όλη τη διεπαφή. Τα σύμβολα έχουν παρένθεση ή τελεία ώστε να μην
// πιάνονται σχόλια που απλώς αναφέρουν το όνομα.
const everywhere = [
  'Math.random(', 'Object.assign(', 'eval(', 'new Function(',
  '.__proto__', '["__proto__"]', "['__proto__']"
];
const corePrefix = join('ui', 'core');
const uiPrefix = 'ui' + '/';
const generated = join('ui', 'bundle.js');
let bad = 0;
for (const f of files) {
  if (f === generated) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  const rules = [];
  if (f.startsWith(corePrefix)) for (const t of coreOnly) rules.push([t, 'η καθαρή λογική δεν αγγίζει DOM/δίκτυο/storage']);
  if (f.startsWith(uiPrefix)) for (const t of everywhere) rules.push([t, 'απαγορευμένο μοτίβο ασφάλειας']);
  for (const [token, why] of rules) {
    lines.forEach((line, i) => {
      if (line.includes(token)) {
        console.error('lint: ' + f + ':' + (i + 1) + ' ' + token + ' — ' + why);
        bad += 1;
      }
    });
  }
}
if (bad > 0) process.exit(1);
console.log('lint: ' + files.size + ' αρχεία εντάξει');
