// Συμφωνία Cargo.toml με Cargo.lock. Το lock μπορεί να έχει πολλές εκδόσεις
// του ίδιου crate από μεταβατικές εξαρτήσεις, άρα αρκεί μία συμβατή.
import { readFileSync } from 'node:fs';

const toml = readFileSync('rust/diaulos-core/Cargo.toml', 'utf8');
const lock = readFileSync('rust/diaulos-core/Cargo.lock', 'utf8');
const start = toml.indexOf('[dependencies]');
const rest = toml.slice(start + 14);
const end = rest.indexOf('\n[');
const section = end === -1 ? rest : rest.slice(0, end);

const wanted = [];
for (const line of section.split('\n')) {
  const t = line.trim();
  const a = /^([a-z0-9_-]+)\s*=\s*"([^"]+)"/.exec(t);
  if (a) { wanted.push([a[1], a[2]]); continue; }
  const b = /^([a-z0-9_-]+)\s*=\s*\{[^}]*version\s*=\s*"([^"]+)"/.exec(t);
  if (b) wanted.push([b[1], b[2]]);
}

const locked = new Map();
for (const block of lock.split('[[package]]')) {
  const n = /^name\s*=\s*"([^"]+)"/m.exec(block);
  const v = /^version\s*=\s*"([^"]+)"/m.exec(block);
  if (n && v) {
    if (!locked.has(n[1])) locked.set(n[1], []);
    locked.get(n[1]).push(v[1]);
  }
}

function fits(req, have) {
  const base = req.replace(/^[\^~]/, '').split('.');
  const got = have.split('.');
  const depth = base[0] === '0' ? 2 : 1;
  for (let i = 0; i < depth; i++) if (base[i] !== got[i]) return false;
  return true;
}

const bad = [];
let multi = 0;
for (const [name, req] of wanted) {
  const all = locked.get(name);
  if (all === undefined) { bad.push(name + ': λείπει από το lock'); continue; }
  if (all.length > 1) multi++;
  if (!all.some((v) => fits(req, v))) bad.push(name + ': ζητείται ' + req + ', κλειδωμένα ' + all.join(', '));
}
if (bad.length) { for (const b of bad) console.error('derive-deps: ' + b); process.exit(1); }
console.log('derive-deps: ' + wanted.length + ' εξαρτήσεις συμφωνούν, ' + multi + ' με πολλές εκδόσεις');
