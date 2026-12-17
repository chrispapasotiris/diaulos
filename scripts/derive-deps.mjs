// Παίρνει τις εκδόσεις PQ βιβλιοθηκών από το intranet-core, τοπικά.
// Fail-closed: αν δεν βρεθούν, δεν γράφεται Cargo.toml και οι πύλες κόβονται.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

const home = process.env.HOME;
const candidates = [
  '../intranet/rust/intranet-core/Cargo.toml',
  `${home}/projects/intranet/rust/intranet-core/Cargo.toml`,
  `${home}/intranet/rust/intranet-core/Cargo.toml`
];
let path = candidates.find((p) => existsSync(p));
if (!path) {
  try {
    const out = execSync(
      `find "${home}" -maxdepth 6 -type f -path '*intranet-core/Cargo.toml' 2>/dev/null | head -1`,
      { encoding: 'utf8' }
    ).trim();
    if (out) path = out;
  } catch { /* αγνοείται, θα κοπεί παρακάτω */ }
}
if (!path) {
  console.error('derive-deps: δεν βρέθηκε το intranet-core/Cargo.toml');
  process.exit(1);
}

const src = readFileSync(path, 'utf8');
function line(name) {
  const re = new RegExp(`^\\s*${name}\\s*=\\s*(.+)$`, 'm');
  const m = src.match(re);
  return m ? m[1].trim() : null;
}
function version(name) {
  const l = line(name);
  if (!l) return null;
  const m = l.match(/"([^"]+)"/);
  return m ? m[1] : null;
}

const need = ['ml-kem', 'ml-dsa', 'x25519-dalek'];
const got = {};
for (const n of need) {
  const v = version(n);
  if (!v) {
    console.error(`derive-deps: λείπει η εξάρτηση ${n} από το ${path}`);
    process.exit(1);
  }
  got[n] = v;
}
const randCore = version('rand_core') || version('rand-core') || '0.6';

const mlKem = line('ml-kem');
const mlDsa = line('ml-dsa');
const xLine = line('x25519-dalek');
const xOut = xLine.includes('static_secrets')
  ? xLine
  : `{ version = "${got['x25519-dalek']}", features = ["static_secrets"] }`;

const toml = `[package]
name = "diaulos-core"
version = "0.1.0"
edition = "2021"
license = "PolyForm-Noncommercial-1.0.0"
publish = false

# Οι εκδόσεις PQ προέρχονται από το intranet-core: ${path}
[dependencies]
aes-gcm = "0.10"
argon2 = "0.5"
base64 = "0.22"
hkdf = "0.12"
hmac = "0.12"
rand = "0.8"
rand_core = "${randCore}"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
sha2 = "0.10"
sha3 = "0.10"
zeroize = "1"
ml-kem = ${mlKem}
ml-dsa = ${mlDsa}
x25519-dalek = ${xOut}

[[bin]]
name = "smoke"
path = "src/bin/smoke.rs"
`;

writeFileSync('rust/diaulos-core/Cargo.toml', toml);
console.log(`derive-deps: εντάξει από ${path}`);
console.log(`  ml-kem ${got['ml-kem']} | ml-dsa ${got['ml-dsa']} | x25519-dalek ${got['x25519-dalek']} | rand_core ${randCore}`);
