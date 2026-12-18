// SBOM σε μορφή CycloneDX από το Cargo.lock. Χωρίς εργαλεία, χωρίς δίκτυο.
import { readFileSync, writeFileSync } from 'node:fs';

const lock = readFileSync('rust/diaulos-core/Cargo.lock', 'utf8');
const components = [];
for (const block of lock.split('[[package]]')) {
  const n = /^name\s*=\s*"([^"]+)"/m.exec(block);
  const v = /^version\s*=\s*"([^"]+)"/m.exec(block);
  if (!n || !v) continue;
  const sum = /^checksum\s*=\s*"([0-9a-f]{64})"/m.exec(block);
  const c = {
    type: 'library',
    'bom-ref': 'pkg:cargo/' + n[1] + '@' + v[1],
    name: n[1],
    version: v[1],
    purl: 'pkg:cargo/' + n[1] + '@' + v[1]
  };
  if (sum) c.hashes = [{ alg: 'SHA-256', content: sum[1] }];
  components.push(c);
}
components.sort((a, b) => (a.name + a.version).localeCompare(b.name + b.version));
const doc = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  version: 1,
  metadata: { component: { type: 'application', name: 'diaulos-core', version: '0.1.0' } },
  components
};
writeFileSync('sbom.json', JSON.stringify(doc, null, 2) + '\n');
console.log('sbom: ' + components.length + ' εξαρτήσεις με purl και checksum');
