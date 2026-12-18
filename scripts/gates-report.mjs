// Ειλικρινής δήλωση πυλών. Η επιτυχία δεν είναι σκέτη όταν παραλείφθηκαν πύλες.
import { writeFileSync, mkdirSync } from 'node:fs';

const skipped = process.argv.slice(2).filter(Boolean);
const report = { complete: skipped.length === 0, skipped, at: new Date().toISOString() };
mkdirSync('target', { recursive: true });
writeFileSync('target/gates-report.json', JSON.stringify(report, null, 2) + '\n');
if (skipped.length === 0) {
  console.log('== πυλες ενταξει ==');
} else {
  console.log('== πυλες με παραλειψεις ==');
  for (const s of skipped) console.log('παραλείφθηκε: ' + s);
  console.log('οι ιδιότητες αυτών των εργαλείων επιβάλλονται τοπικά από advisories.mjs και licenses.mjs');
}
