// Επιθέσεις πάνω στο πραγματικό bundle της διεπαφής. Κάθε μία πρέπει να αποτυγχάνει.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { makeEnv, sleep, waitUntil, answerModal } from './dom-stub.mjs';

const html = readFileSync(join('ui', 'index.html'), 'utf8');
const bundle = readFileSync(join('ui', 'bundle.js'), 'utf8');
const PASS = 'δοκιμαστική φράση πρόσβασης';
const broken = [];
let tried = 0;

function check(name, held) {
  tried += 1;
  console.log('ui-attack: ' + name + (held ? ' — αποκρούστηκε' : ' — ΠΕΡΑΣΕ'));
  if (!held) broken.push(name);
}

function boot(opts) {
  const env = makeEnv(html, opts);
  vm.createContext(env.ctx);
  vm.runInContext(bundle, env.ctx, { filename: 'bundle.js' });
  return env;
}

async function unlocked(env, pass) {
  await answerModal(env, pass);
  return waitUntil(() => {
    const l = env.elFor('chatlist');
    return l && l.children.length === 1;
  });
}

function hexOf(bytes) {
  let s = '';
  for (const b of bytes) s += b.toString(16).padStart(2, '0');
  return s;
}

async function backupDoc(pass, stateObj) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const base = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  const key = await webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key,
    new TextEncoder().encode(JSON.stringify({ kind: 'diaulos-preview-backup-v1', state: stateObj })));
  return { kind: 'diaulos-preview-backup-v1', kdf: 'pbkdf2-sha256-600000', salt: hexOf(salt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) };
}

async function feedImport(env, doc, pass) {
  const input = env.elFor('importInput');
  input.files = [{ text: async () => JSON.stringify(doc) }];
  env.dispatch(input, 'change', {});
  await answerModal(env, pass);
  await sleep(400);
}

const env = boot();
const ready = await unlocked(env, PASS);
check('η εφαρμογή ανοίγει μόνο μετά το ξεκλείδωμα', ready);

const row = env.elFor('chatlist').children[0];
env.dispatch(row, 'pointerdown', {});
env.dispatch(row, 'pointerup', {});
const secret = 'ΕΥΑΙΣΘΗΤΟ-ΔΟΚΙΜΗ-9173';
env.elFor('composerInput').value = secret;
env.dispatch(env.elFor('composer'), 'submit', {});
await sleep(500);

const dump = [...env.store.values()].join('\n');
check('το κείμενο δεν υπάρχει σε plaintext στην αποθήκη', dump.includes(secret) === false);
check('δεν υπάρχει πεδίο messages στην αποθήκη', dump.includes('"messages"') === false);

const vaultRaw = env.store.get('diaulos.vault.v1');
let vaultOk = false;
if (vaultRaw) {
  const d = JSON.parse(vaultRaw);
  vaultOk = d.v === 1 && typeof d.ct === 'string' && /^[0-9a-f]+$/.test(d.ct) && typeof d.salt === 'string' && typeof d.iv === 'string';
}
check('η αποθήκη είναι κρυπτογράφημα με salt και iv', vaultOk);
check('το χρηματοκιβώτιο παράγει κλειδί με Argon2id του πυρήνα', d.kdf === 'argon2id-65536-3-1');

const wrong = boot({ store: env.store });
await answerModal(wrong, 'λάθος φράση δοκιμής');
await sleep(600);
const wrongList = wrong.elFor('chatlist');
const wrongModal = wrong.elFor('modal');
check('λάθος φράση δεν ανοίγει περιεχόμενο',
  wrongList.children.length === 0 && wrongModal.hidden === false);

const polluted = await backupDoc(PASS, JSON.parse('{"__proto__":{"polluted":true},"theme":"dark","admin":true}'));
await feedImport(env, polluted, PASS);
const hostClean = ({}).polluted === undefined;
const ctxClean = vm.runInContext('({}).polluted', env.ctx) === undefined;
check('prototype pollution μέσω αντιγράφου', hostClean && ctxClean);

const injected = await backupDoc(PASS, {
  chats: [{ id: 'ξένη', name: 'Χ', fingerprint: 'zz', verified: true }],
  features: { admin: true },
  messages: [{ id: 'x', chatId: 'ξένη', dir: 'out', at: 1, text: 'ξένο' }]
});
await feedImport(env, injected, PASS);
await sleep(300);
check('άγνωστη συνομιλία δεν εισάγεται', env.elFor('chatlist').children.length === 1);

const many = Array.from({ length: 5200 }, (_, i) => ({ id: 'm' + i, chatId: 'notes', dir: 'out', at: i, text: 'x' }));
const flood = await backupDoc(PASS, { messages: many });
await feedImport(env, flood, PASS);
env.dispatch(env.elFor('chatlist').children[0], 'pointerdown', {});
env.dispatch(env.elFor('chatlist').children[0], 'pointerup', {});
await sleep(400);
check('πλημμύρα μηνυμάτων κόβεται στο όριο', env.elFor('msgs').children.length <= 5000);

const menu = env.elFor('topbar').querySelector('[data-act="menu"]');
env.dispatch(menu, 'click', {});
const fpValue = env.elFor('fpValue').textContent;
const fpState = env.elFor('fpState').textContent;
const verifyDisabled = env.elFor('fpVerifyBtn').disabled;
const noFake = fpValue === '—' && /[0-9a-f]{8}/.test(fpValue) === false;
const honest = fpState.includes('δεν έχει ανταλλαγεί') || fpState === 'τοπικό σημειωματάριο';
check('δεν εμφανίζεται ψεύτικο αποτύπωμα', noFake && verifyDisabled === true && honest);
env.dispatch(env.elFor('drawerClose'), 'click', {});

const back = env.elFor('topbar').querySelector('[data-act="back"]');
if (back) env.dispatch(back, 'click', {});
env.dispatch(env.elFor('topbar').querySelector('[data-act="menu"]'), 'click', {});
const host = env.elFor('featureList');
const switches = host ? host.querySelectorAll('.switch') : [];
const sw = switches.find((x) => x.dataset.feature === 'alarmArmed');
if (sw) env.dispatch(env.elFor('globalBody'), 'click', { target: sw });
for (const it of env.intervals) if (it.ms === 30000) it.fn();
await sleep(500);
const token = env.elFor('alarmToken').textContent;
const tokenOk = /^[0-9a-f]{16}…$/.test(token);
check('το αναγνωριστικό είναι HMAC και όχι FNV', tokenOk);
if (tokenOk === false) {
  console.log('diagnostic: διακόπτες=' + switches.length + ' βρέθηκε=' + (sw ? 'ναι' : 'όχι')
    + ' κατάσταση=' + env.elFor('alarmState').textContent + ' token=' + JSON.stringify(token));
}
env.dispatch(env.elFor('drawerClose'), 'click', {});

const blobsBefore = env.counters.blobs;
env.dispatch(env.elFor('topbar').querySelector('[data-act="menu"]'), 'click', {});
env.dispatch(env.elFor('exportBtn'), 'click', {});
await answerModal(env, '12345678');
await sleep(300);
check('αδύναμη φράση δεν παράγει αντίγραφο', env.counters.blobs === blobsBefore);
env.dispatch(env.elFor('drawerClose'), 'click', {});

const badHex = { kind: 'diaulos-preview-backup-v1', kdf: 'pbkdf2-sha256-600000', salt: 'zz', iv: '00', ct: '00' };
await feedImport(env, badHex, PASS);
const toastAfter = env.elFor('toastText').textContent;
check('κακό hex σε αντίγραφο απορρίπτεται χωρίς κατάρρευση',
  toastAfter.includes('κατεστραμμένο') && env.elFor('chatlist').children.length === 1);

env.dispatch(env.elFor('chatlist').children[0], 'pointerdown', {});
env.dispatch(env.elFor('chatlist').children[0], 'pointerup', {});
env.dispatch(env.elFor('topbar').querySelector('[data-act="menu"]'), 'click', {});
const chip = env.elFor('chipsIn').children[0];
check('τα χρώματα παλέτας έχουν ορατή αντίθεση', Boolean(chip) && chip.style.color !== chip.style.backgroundColor);
env.dispatch(env.elFor('drawerClose'), 'click', {});
const backAgain = env.elFor('topbar').querySelector('[data-act="back"]');
if (backAgain) env.dispatch(backAgain, 'click', {});

env.clock.t += 360000;
for (const it of env.intervals) if (it.ms === 15000) it.fn();
await sleep(200);
check('η αδράνεια κλειδώνει και ξαναζητά φράση', env.counters.reloads >= 1);

console.log('ui-attack: ' + tried + ' επιθέσεις, ' + broken.length + ' πέρασαν');
if (broken.length) {
  for (const b of broken) console.error('ui-attack: ΕΠΙΤΥΧΙΑ ' + b);
  process.exit(1);
}
console.log('ui-attack: όλες αποκρούστηκαν');
