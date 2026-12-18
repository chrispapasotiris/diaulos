// Παράγει αυτόνομο bundle ώστε η διεπαφή να ανοίγει και από file://.
// Fail-closed: κάθε ονομασία που εισάγεται πρέπει να δεσμεύεται στο αποτέλεσμα.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const order = [
  'core/preview.mjs', 'core/caps.mjs', 'core/initials.mjs', 'core/chats.mjs',
  'core/seed.mjs', 'core/settings.mjs', 'core/conversation.mjs', 'core/media.mjs', 'core/state.mjs', 'core/verify.mjs',
  'probes.mjs', 'app.mjs'
];

const aliases = new Map();
const needed = new Set();
const parts = [];

for (const rel of order) {
  const src = readFileSync(join('ui', rel), 'utf8');
  for (const m of src.matchAll(/^import\s+\{([^}]+)\}\s+from\s+'[^']+';\s*$/gm)) {
    for (const spec of m[1].split(',')) {
      const bits = spec.trim().split(/\s+as\s+/);
      const orig = bits[0].trim();
      const used = bits.length === 2 ? bits[1].trim() : orig;
      needed.add(orig);
      needed.add(used);
      if (bits.length === 2) aliases.set(used, orig);
    }
  }
  const stripped = src
    .replace(/^import\s+.*?from\s+'[^']+';\s*$/gm, '')
    .replace(/^export\s+/gm, '');
  if (stripped.trim().length === 0) {
    console.error('build-ui: κενό module ' + rel);
    process.exit(1);
  }
  parts.push('/* --- ' + rel + ' --- */\n' + stripped.trim());
}

let aliasBlock = '';
if (aliases.size > 0) {
  const lines = [...aliases].map((pair) => 'const ' + pair[0] + ' = ' + pair[1] + ';');
  aliasBlock = '/* --- δεσμεύσεις ψευδωνύμων --- */\n' + lines.join('\n') + '\n\n';
}

const last = parts.pop();
const out = '/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */\n'
  + "(function () {\n'use strict';\n"
  + parts.join('\n\n') + '\n\n' + aliasBlock + last + '\n})();\n';

const missing = [];
for (const name of needed) {
  const re = new RegExp('(function|const|let|class)\\s+' + name + '\\b');
  if (re.test(out) === false) missing.push(name);
}
if (/^\s*(import|export)\s/m.test(out)) missing.push('απέμειναν import/export');
if (missing.length > 0) {
  for (const m of missing) console.error('build-ui: δεν δεσμεύεται το ' + m);
  process.exit(1);
}

writeFileSync(join('ui', 'bundle.js'), out);
console.log('build-ui: ' + order.length + ' modules, ' + needed.size + ' δεσμεύσεις, ' + aliases.size + ' ψευδώνυμα -> ui/bundle.js');
