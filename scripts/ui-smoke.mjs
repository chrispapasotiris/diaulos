// Στατικός έλεγχος κελύφους: κάθε αναφορά σε αρχείο, module, id και εικονίδιο πρέπει να υπάρχει.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const root = 'ui';
const html = readFileSync(join(root, 'index.html'), 'utf8');
const problems = [];

for (const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
  const ref = m[1];
  if (/^(https?:|data:|mailto:)/.test(ref)) continue;
  if (existsSync(join(root, ref)) === false) problems.push(`λείπει αρχείο: ${ref}`);
}

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const symbols = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));

const mjsFiles = [];
for (const d of [root, join(root, 'core')]) {
  if (existsSync(d) === false) continue;
  for (const f of readdirSync(d)) if (f.endsWith('.mjs')) mjsFiles.push(join(d, f));
}

for (const f of mjsFiles) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/from\s+'(\.[^']+)'/g)) {
    if (existsSync(resolve(dirname(f), m[1])) === false) problems.push(`${f}: λείπει import ${m[1]}`);
  }
  for (const m of src.matchAll(/\$\('([^']+)'\)/g)) {
    if (ids.has(m[1]) === false) problems.push(`${f}: άγνωστο id ${m[1]}`);
  }
  for (const m of src.matchAll(/icon\('([^']+)'/g)) {
    if (symbols.has(m[1]) === false) problems.push(`${f}: άγνωστο εικονίδιο ${m[1]}`);
  }
}

for (const m of html.matchAll(/href="#(i-[^"]+)"/g)) {
  if (symbols.has(m[1]) === false) problems.push(`html: άγνωστο εικονίδιο ${m[1]}`);
}
for (const m of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
  for (const id of m[1].split(/\s+/)) {
    if (ids.has(id) === false) problems.push(`html: aria αναφορά σε ανύπαρκτο id ${id}`);
  }
}

const appSrc = readFileSync(join(root, 'app.mjs'), 'utf8');
if (/innerHTML|document\.write|fetch\(/.test(appSrc)) problems.push('app.mjs: απαγορευμένη ενέργεια');
if (appSrc.includes('hiddenPreview(chat.id)') === false) problems.push('app.mjs: η απόκρυψη δεν καλεί τον καθαρό πυρήνα');

if (problems.length > 0) {
  for (const p of problems) console.error(`ui-smoke: ${p}`);
  process.exit(1);
}
console.log(`ui-smoke: ${mjsFiles.length} modules, ${ids.size} ids, ${symbols.size} εικονίδια — εντάξει`);
