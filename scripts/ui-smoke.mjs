import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const root = 'ui';
const html = readFileSync(join(root, 'index.html'), 'utf8');
const problems = [];

for (const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
  const ref = m[1];
  if (/^(https?:|data:|mailto:)/.test(ref)) continue;
  if (existsSync(join(root, ref)) === false) problems.push('λείπει αρχείο: ' + ref);
}
if (/type="module"/.test(html)) problems.push('index.html: ES module δεν φορτώνει από file://');
if (html.includes('src="bundle.js"') === false) problems.push('index.html: δεν φορτώνει το bundle');
if (html.includes('coming NOT soon') === false) problems.push('index.html: λείπει η σήμανση coming NOT soon');

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const symbols = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));

const need = ['globalBody', 'chatBody', 'bgSwatches', 'paletteSeg', 'chipsIn', 'chipsOut',
  'bubbleIn', 'bubbleOut', 'radiusRange', 'sizeRange', 'densityRange', 'sizeVal',
  'nickInput', 'contactPhotoBtn', 'contactPhotoClear', 'profilePhotoBtn', 'profilePhotoClear',
  'featureList', 'acc-profile', 'profileBadge', 'modal', 'fpVerifyBtn'];
for (const n of need) {
  if (ids.has(n) === false) problems.push('html: λείπει το ' + n);
}

const mjsFiles = [];
for (const d of [root, join(root, 'core')]) {
  if (existsSync(d) === false) continue;
  for (const f of readdirSync(d)) if (f.endsWith('.mjs')) mjsFiles.push(join(d, f));
}

const bundlePath = join(root, 'bundle.js');
const bundle = existsSync(bundlePath) ? readFileSync(bundlePath, 'utf8') : '';

for (const f of mjsFiles) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/import\s+\{([^}]+)\}\s+from\s+'(\.[^']+)'/g)) {
    const target = resolve(dirname(f), m[2]);
    if (existsSync(target) === false) { problems.push(f + ': λείπει import ' + m[2]); continue; }
    const tsrc = readFileSync(target, 'utf8');
    for (const spec of m[1].split(',')) {
      const bits = spec.trim().split(/\s+as\s+/);
      const orig = bits[0].trim();
      const used = bits.length === 2 ? bits[1].trim() : orig;
      const re = new RegExp('export\\s+(function|const|let|class)\\s+' + orig + '\\b');
      if (re.test(tsrc) === false) problems.push(f + ': το ' + m[2] + ' δεν εξάγει το ' + orig);
      if (bundle) {
        const rb = new RegExp('(function|const|let|class)\\s+' + used + '\\b');
        if (rb.test(bundle) === false) problems.push('bundle.js: δεν δεσμεύεται το ' + used);
      }
    }
  }
  for (const m of src.matchAll(/byId\('([^']+)'\)/g)) {
    if (ids.has(m[1]) === false) problems.push(f + ': άγνωστο id ' + m[1]);
  }
  for (const m of src.matchAll(/icon\('([^']+)'/g)) {
    if (symbols.has(m[1]) === false) problems.push(f + ': άγνωστο εικονίδιο ' + m[1]);
  }
}

for (const m of html.matchAll(/href="#(i-[^"]+)"/g)) {
  if (symbols.has(m[1]) === false) problems.push('html: άγνωστο εικονίδιο ' + m[1]);
}
for (const m of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
  for (const id of m[1].split(/\s+/)) {
    if (ids.has(id) === false && id.startsWith('acc-') === false) problems.push('html: aria σε ανύπαρκτο id ' + id);
  }
}

const css = readFileSync(join(root, 'styles.css'), 'utf8');
for (const bg of ['carbon', 'petrol', 'amber', 'grid', 'paper']) {
  if (css.includes('.preview[data-bg="' + bg + '"]') === false) problems.push('styles.css: το φόντο ' + bg + ' δεν μπαίνει στην προεπισκόπηση');
}
for (const fin of ['finish-metal', 'finish-neon']) {
  if (css.includes('.' + fin + ' ') === false) problems.push('styles.css: λείπει το φινίρισμα ' + fin);
}

const appSrc = readFileSync(join(root, 'app.mjs'), 'utf8');
if (/innerHTML|document\.write|fetch\(/.test(appSrc)) problems.push('app.mjs: απαγορευμένη ενέργεια');
if (appSrc.includes('hiddenPreview(chat.id)') === false) problems.push('app.mjs: η απόκρυψη δεν καλεί τον πυρήνα');
if (appSrc.includes("openDrawer(openChatId === null ? 'global' : 'chat')") === false) problems.push('app.mjs: το κουμπί δεν αλλάζει ρόλο');
if (appSrc.includes('openSection === sec ? null : sec') === false) problems.push('app.mjs: τα συρτάρια δεν είναι αμοιβαία αποκλειόμενα');
if (appSrc.includes('`')) problems.push('app.mjs: backtick δεν επιτρέπεται');
if (appSrc.includes('$(')) problems.push('app.mjs: ακολουθία δολαρίου-παρένθεσης δεν επιτρέπεται');

if (bundle === '') {
  problems.push('λείπει το ui/bundle.js');
} else {
  if (/^\s*(import|export)\s/m.test(bundle)) problems.push('bundle.js: απέμειναν import/export');
  const fns = ['hiddenPreview', 'resolveCapabilities', 'initials', 'orderChats', 'seedChats',
    'sanitizeFeatures', 'sanitizeAppearance', 'matches', 'collectProbes', 'renderFeatures',
    'syncAccordions', 'renderPalettes', 'paintAvatarSlot'];
  for (const fn of fns) {
    if (bundle.includes('function ' + fn) === false) problems.push('bundle.js: λείπει η ' + fn);
  }
  const opens = (bundle.match(/\{/g) || []).length;
  const closes = (bundle.match(/\}/g) || []).length;
  if (opens !== closes) problems.push('bundle.js: ασύμμετρα άγκιστρα');
}

if (problems.length > 0) {
  for (const p of problems) console.error('ui-smoke: ' + p);
  process.exit(1);
}
console.log('ui-smoke: ' + mjsFiles.length + ' modules, ' + ids.size + ' ids, ' + symbols.size + ' εικονίδια, bundle εντάξει');
