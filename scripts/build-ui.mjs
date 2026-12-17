// Παράγει ένα αυτόνομο bundle ώστε η διεπαφή να ανοίγει και από file://.
// Τα ES modules μπλοκάρονται από τον περιηγητή σε τοπικό αρχείο, οπότε τα
// καθαρά modules παραμένουν πηγή για τους ελέγχους και ενώνονται σε ένα σενάριο.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const order = [
  'core/preview.mjs',
  'core/caps.mjs',
  'core/initials.mjs',
  'core/chats.mjs',
  'core/seed.mjs',
  'app.mjs'
];

const parts = [];
for (const rel of order) {
  const src = readFileSync(join('ui', rel), 'utf8');
  const stripped = src
    .replace(/^import\s+.*?from\s+'[^']+';\s*$/gm, '')
    .replace(/^export\s+/gm, '');
  parts.push(`/* --- ${rel} --- */\n${stripped.trim()}`);
}

const out = `/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */
(function () {
'use strict';
${parts.join('\n\n')}
})();
`;

writeFileSync(join('ui', 'bundle.js'), out);
console.log(`build-ui: ${order.length} modules -> ui/bundle.js (${out.length} bytes)`);
