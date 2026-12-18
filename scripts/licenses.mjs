// Επιβολή του deny.toml χωρίς cargo-deny: άδειες από cargo metadata,
// απαγόρευση wildcards, και αναφορά πολλαπλών εκδόσεων.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const meta = JSON.parse(execFileSync('cargo',
  ['metadata', '--format-version', '1', '--offline', '--manifest-path', 'rust/diaulos-core/Cargo.toml'],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
const deny = readFileSync('deny.toml', 'utf8');
const allowBlock = /allow\s*=\s*\[([\s\S]*?)\]/.exec(deny);
if (!allowBlock) { console.error('licenses: δεν βρέθηκε allow στο deny.toml'); process.exit(1); }
const allow = [...allowBlock[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);

const used = new Set((meta.resolve && meta.resolve.nodes ? meta.resolve.nodes : []).map((n) => n.id));
const bad = [];
const versions = new Map();
let checked = 0;

for (const p of meta.packages) {
  if (used.size > 0 && used.has(p.id) === false) continue;
  checked += 1;
  versions.set(p.name, (versions.get(p.name) || 0) + 1);
  const expr = (p.license || '').trim();
  if (expr === '') { bad.push(p.name + ': χωρίς δηλωμένη άδεια'); continue; }
  const clean = expr.replace(/[()]/g, ' ').replace(/\//g, ' OR ').trim();
  const ok = clean.split(/\s+AND\s+/i).every((part) => part
    .split(/\s+OR\s+/i).map((s) => s.trim()).filter(Boolean)
    .some((token) => allow.includes(token)));
  if (ok === false) bad.push(p.name + ': μη επιτρεπτή άδεια ' + expr);
}

const toml = readFileSync('rust/diaulos-core/Cargo.toml', 'utf8');
const start = toml.indexOf('[dependencies]');
const rest = toml.slice(start + 14);
const end = rest.indexOf('\n[');
for (const line of (end === -1 ? rest : rest.slice(0, end)).split('\n')) {
  const t = line.trim();
  if (t === '' || t.startsWith('#')) continue;
  if (/^[a-z0-9_-]+\s*=/.test(t) && /version\s*=\s*"\*"|=\s*"\*"/.test(t)) bad.push('wildcard έκδοση: ' + t);
  if (/^[a-z0-9_-]+\s*=\s*\{\s*\}/.test(t)) bad.push('χωρίς έκδοση: ' + t);
}

const multi = [...versions.entries()].filter(([, n]) => n > 1).map(([k]) => k);
if (multi.length) console.log('licenses: πολλαπλές εκδόσεις ' + multi.join(', '));
if (bad.length) { for (const b of bad) console.error('licenses: ' + b); process.exit(1); }
console.log('licenses: ' + checked + ' πακέτα με επιτρεπτή άδεια, καμία wildcard');
