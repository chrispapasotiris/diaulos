// Έλεγχος στη βάση RustSec με πλήρη εύρη εκδόσεων. Κάθε patched entry είναι
// εναλλακτική, και μέσα της οι συγκρίσεις με κόμμα είναι AND.
// Τα informational και τα υπό συνθήκη advisories τυπώνονται ως προειδοποίηση,
// όχι ως αποτυχία, και οι συνθήκες ελέγχονται από την υγιεινή.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const DB = 'target/advisory-db';
if (!existsSync(DB)) {
  try {
    execFileSync('git', ['clone', '--depth', '1', 'https://github.com/rustsec/advisory-db', DB], { stdio: 'inherit' });
  } catch {
    console.error('advisories: δεν κατέβηκε η βάση RustSec');
    process.exit(1);
  }
}

function base(v) { return v.split('-')[0].split('.').map((x) => Number.parseInt(x, 10) || 0); }
function cmp(a, b) {
  const x = base(a); const y = base(b);
  for (let i = 0; i < 3; i += 1) { const d = (x[i] || 0) - (y[i] || 0); if (d !== 0) return d; }
  const pa = a.includes('-'); const pb = b.includes('-');
  if (pa && !pb) return -1;
  if (!pa && pb) return 1;
  return 0;
}
function satisfies(v, range) {
  return range.split(',').map((s) => s.trim()).filter(Boolean).every((c) => {
    const m = /^(>=|<=|>|<|=)?\s*(.+)$/.exec(c);
    if (!m) return false;
    const d = cmp(v, m[2].trim());
    switch (m[1] || '=') {
      case '>=': return d >= 0;
      case '<=': return d <= 0;
      case '>': return d > 0;
      case '<': return d < 0;
      default: return d === 0;
    }
  });
}
function ranges(txt, key) {
  const m = new RegExp(key + '\\s*=\\s*\\[([^\\]]*)\\]').exec(txt);
  if (!m) return [];
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

const lock = readFileSync('rust/diaulos-core/Cargo.lock', 'utf8');
const locked = new Map();
for (const b of lock.split('[[package]]')) {
  const n = /^name\s*=\s*"([^"]+)"/m.exec(b);
  const v = /^version\s*=\s*"([^"]+)"/m.exec(b);
  if (n && v) {
    if (!locked.has(n[1])) locked.set(n[1], []);
    locked.get(n[1]).push(v[1]);
  }
}

const dir = join(DB, 'crates');
const bad = [];
const warn = [];
let seen = 0;
for (const crate of readdirSync(dir)) {
  const versions = locked.get(crate);
  if (!versions) continue;
  for (const f of readdirSync(join(dir, crate))) {
    if (!f.endsWith('.md')) continue;
    const txt = readFileSync(join(dir, crate, f), 'utf8');
    const patched = ranges(txt, 'patched');
    const unaffected = ranges(txt, 'unaffected');
    if (patched.length === 0 && unaffected.length === 0) continue;
    seen += 1;
    const info = /^\s*informational\s*=/m.test(txt);
    const conditional = /\[affected\]\s*\n\s*(arch|os|functions)|\[affected\.(functions|arch|os)\]/.test(txt);
    for (const v of versions) {
      if (unaffected.some((r) => satisfies(v, r))) continue;
      if (patched.some((r) => satisfies(v, r))) continue;
      const line = crate + ' ' + v + ' — ' + f;
      if (info) warn.push(line + ' (informational)');
      else if (conditional) warn.push(line + ' (υπό συνθήκη, ελέγχεται από την υγιεινή)');
      else bad.push(line);
    }
  }
}
for (const w of warn) console.log('advisories: προειδοποίηση ' + w);
if (bad.length) {
  for (const b of bad) console.error('advisories: ΕΥΑΛΩΤΟ ' + b);
  process.exit(1);
}
console.log('advisories: ' + seen + ' σχετικά advisories, ' + warn.length + ' προειδοποιήσεις, καμία ευάλωτη έκδοση');
