/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */
(function () {
'use strict';
/* --- core/preview.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Η συνάρτηση δεν δέχεται κείμενο μηνύματος. Δεν μπορεί να διαρρεύσει ό,τι δεν λαμβάνει.
// Το μήκος είναι σταθερό και δεν εξαρτάται από το πραγματικό μήνυμα.

const ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω0123456789';
const PREVIEW_LEN = 24;

function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function hiddenPreview(chatId) {
  const id = String(chatId ?? '');
  let h = fnv1a(id) || 0x9e3779b9;
  let out = '';
  for (let i = 0; i < PREVIEW_LEN; i += 1) {
    h = Math.imul(h ^ (h >>> 15), 0x2545f491) >>> 0;
    out += ALPHABET[h % ALPHABET.length];
  }
  return out;
}

function hiddenPreviewList(chatIds) {
  return chatIds.map((id) => ({ id, preview: hiddenPreview(id) }));
}

/* --- core/caps.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Fail-closed: ό,τι δεν έχει ελεγχθεί είναι μη υποστηριζόμενο, με ρητή αιτία.

const RULES = [
  { key: 'bleRelay', label: 'Αναμεταδότης BLE', needs: ['bleAdvertising'] },
  { key: 'wifiAware', label: 'Wi-Fi Aware', needs: ['wifiAware'] },
  { key: 'wifiDirect', label: 'Wi-Fi Direct', needs: ['wifiDirect'] },
  { key: 'wifiRtt', label: 'Έλεγχος απόστασης Wi-Fi RTT', needs: ['wifiRtt'] },
  { key: 'nfcPair', label: 'Ζεύξη με NFC', needs: ['nfc', 'hce'] },
  { key: 'hwIdentity', label: 'Κλειδί δεμένο σε hardware', needs: ['strongBox', 'verifiedBoot'] },
  { key: 'hwThrottle', label: 'Κλιμάκωση προσπαθειών από hardware', needs: ['tee'] },
  { key: 'screenBlock', label: 'Μπλοκάρισμα στιγμιότυπων', needs: ['flagSecure', 'verifiedBoot'] },
  { key: 'captureDetect', label: 'Ανίχνευση καταγραφής οθόνης', needs: ['api34'] },
  { key: 'osNetworkGate', label: 'Διακοπή δικτύου από το OS', needs: ['osNetworkToggle'] },
  { key: 'fcmPush', label: 'Push μέσω FCM', needs: ['fcm'] },
  { key: 'directBoot', label: 'Λήψη πριν το ξεκλείδωμα', needs: ['directBoot'] },
  { key: 'biometric', label: 'Βιομετρικό ως δεύτερη πόρτα', needs: ['biometric'] }
];

function resolveCapabilities(probe = {}) {
  return RULES.map((rule) => {
    const missing = rule.needs.filter((k) => probe[k] !== true);
    const unknown = missing.filter((k) => probe[k] === undefined);
    const supported = missing.length === 0;
    let reason = 'υποστηρίζεται';
    if (!supported) {
      reason = unknown.length > 0
        ? `άγνωστο: ${unknown.join(', ')}`
        : `απουσία: ${missing.join(', ')}`;
    }
    return { key: rule.key, label: rule.label, supported, reason };
  });
}

function unsupportedLabels(probe = {}) {
  return resolveCapabilities(probe).filter((c) => !c.supported).map((c) => c.label);
}

function allKeys() {
  return RULES.map((r) => r.key);
}

/* --- core/initials.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ενιαίο όνομα -> ένα γράμμα. Ονοματεπώνυμο -> πρώτο γράμμα πρώτου και τελευταίου λέξης.
// Οι τόνοι αφαιρούνται ώστε το εικονίδιο να δείχνει καθαρό κεφαλαίο.

const TONED = 'άέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ';
const PLAIN = 'αεηιουωιυιυΑΕΗΙΟΥΩΙΥ';

function stripAccents(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const i = TONED.indexOf(ch);
    out += i >= 0 ? PLAIN[i] : ch;
  }
  return out;
}

function initials(name) {
  const clean = stripAccents(name).trim().replace(/\s+/g, ' ');
  if (clean.length === 0) return '?';
  const words = clean.split(' ').filter(Boolean);
  const first = words[0][0];
  if (words.length === 1) return first.toLocaleUpperCase('el-GR');
  const last = words[words.length - 1][0];
  return (first + last).toLocaleUpperCase('el-GR');
}

/* --- core/chats.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Καρφιτσωμένα πρώτα, μετά κατά πρόσφατη δραστηριότητα. Καμία μετάλλαξη εισόδου.

function orderChats(chats, pinned) {
  const set = new Set(pinned);
  return [...chats].sort((a, b) => {
    const pa = set.has(a.id) ? 1 : 0;
    const pb = set.has(b.id) ? 1 : 0;
    if (pa !== pb) return pb - pa;
    if (b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
    return a.name.localeCompare(b.name, 'el');
  });
}

function lastMessage(messages, chatId) {
  let best = null;
  for (const m of messages) {
    if (m.chatId !== chatId) continue;
    if (best === null || m.at > best.at) best = m;
  }
  return best;
}

function timeLabel(at, now) {
  const diff = Math.max(0, now - at);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'τώρα';
  if (min < 60) return `${min}λ`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}ω`;
  const d = new Date(at);
  const n = new Date(now);
  const startOfToday = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  if (at >= startOfToday - 86400000) return 'χθες';
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function clockLabel(at) {
  const d = new Date(at);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/* --- core/seed.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Δύο δοκιμαστικοί βοηθοί ανάπτυξης με πραγματικό κείμενο εργασίας.

const MIN = 60000;

function seedChats(now) {
  return [
    { id: 'dev-nikos', name: 'Νίκος Πυρήνας', role: 'βοηθός ανάπτυξης', lastAt: now - 4 * MIN },
    { id: 'dev-rea', name: 'Ρέα Κρυπτογράφου', role: 'βοηθός ανάπτυξης', lastAt: now - 52 * MIN }
  ];
}

function seedMessages(now) {
  const at = (m) => now - m * MIN;
  return [
    { id: 's1', chatId: 'dev-nikos', dir: 'in', at: at(96), text: 'Πέρασαν και οι 65 έλεγχοι του πυρήνα. Το clippy δεν βγάζει λέξη.' },
    { id: 's2', chatId: 'dev-nikos', dir: 'out', at: at(93), text: 'Ωραία. Ο combiner δεσμεύει τώρα ciphertext και δημόσια κλειδιά;' },
    { id: 's3', chatId: 'dev-nikos', dir: 'in', at: at(90), text: 'Ναι. Ετικέτα, τα δύο μυστικά, το ciphertext και τα δύο κλειδιά. Άλλαξε οποιοδήποτε και αλλάζει το κλειδί.' },
    { id: 's4', chatId: 'dev-nikos', dir: 'out', at: at(88), text: 'Και η ετικέτα είναι δική μας, όχι του X-Wing. Να μην πουλήσουμε διαλειτουργία που δεν έχουμε.' },
    { id: 's5', chatId: 'dev-nikos', dir: 'in', at: at(4), text: 'Σωστά. Το σημείωσα στο σχόλιο του pq.rs. Επόμενο: ratchet και μηνύματα εκτός σειράς.' },
    { id: 's6', chatId: 'dev-rea', dir: 'in', at: at(180), text: 'Θραύση και ανασύνθεση: διπλότυπα, λάθος δείκτης, ημιτελή μετά το TTL. Όλα απορρίπτονται.' },
    { id: 's7', chatId: 'dev-rea', dir: 'out', at: at(176), text: 'Το μήκος φαίνεται καθόλου;' },
    { id: 's8', chatId: 'dev-rea', dir: 'in', at: at(171), text: 'Όχι. Κλάσεις padding πριν τη θραύση. Μήνυμα 100 και 200 byte βγάζουν ίδιο αριθμό πλαισίων.' },
    { id: 's9', chatId: 'dev-rea', dir: 'out', at: at(120), text: 'Και το κλειδί συναγερμού μένει ξεχωριστό από την ταυτότητα.' },
    { id: 's10', chatId: 'dev-rea', dir: 'in', at: at(52), text: 'Μένει. Επιβιώνει του σβησίματος και υπογράφει μόνο τη δήλωση κλοπής. Δεν ανοίγει τίποτα.' }
  ];
}

/* --- app.mjs --- */
// Κέλυφος διεπαφής. Η καθαρή λογική ζει στο ui/core.
// Καμία κλήση δικτύου, κανένα ψεύτικο «παραδόθηκε», κανένα άδειο κουμπί.






const KEY = 'diaulos.ui.v1';
const HOLD_MS = 420;
const MOVE_TOL = 10;

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const icon = (name, cls) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', cls ? `ic ${cls}` : 'ic');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${name}`);
  svg.append(use);
  return svg;
};

const media = window.matchMedia('(prefers-color-scheme: dark)');
const now = () => Date.now();

function defaults() {
  const t = now();
  return { theme: 'system', hidePreview: false, pinned: [], chats: seedChats(t), messages: seedMessages(t) };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return defaults();
    const parsed = JSON.parse(raw);
    const base = defaults();
    return {
      theme: ['light', 'dark', 'system'].includes(parsed.theme) ? parsed.theme : base.theme,
      hidePreview: parsed.hidePreview === true,
      pinned: Array.isArray(parsed.pinned) ? parsed.pinned : [],
      chats: Array.isArray(parsed.chats) && parsed.chats.length > 0 ? parsed.chats : base.chats,
      messages: Array.isArray(parsed.messages) ? parsed.messages : base.messages
    };
  } catch {
    return defaults();
  }
}

const state = load();
let tab = 'chats';
let openChatId = null;
let menuChatId = null;
let toastTimer = 0;
let undoFn = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { continueWithoutStorage(); }
}
function continueWithoutStorage() { /* η προβολή συνεχίζει κανονικά */ }

function effectiveTheme() {
  return state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme;
}

function applyTheme() {
  const t = effectiveTheme();
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#191d21' : '#f3f5f6');
  for (const b of $('themeSeg').querySelectorAll('.seg-btn')) {
    const on = b.dataset.themeValue === state.theme;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
  $('themeHint').textContent = state.theme === 'system'
    ? `Ακολουθεί το σύστημα. Τώρα εφαρμόζεται ${t === 'dark' ? 'σκοτεινό' : 'φωτεινό'}.`
    : `Κλειδωμένο σε ${t === 'dark' ? 'σκοτεινό' : 'φωτεινό'}, ανεξάρτητα από το σύστημα.`;
}

media.addEventListener('change', () => { if (state.theme === 'system') applyTheme(); });

function renderHeader() {
  const bar = $('topbar');
  bar.replaceChildren();
  if (openChatId !== null) {
    const chat = state.chats.find((c) => c.id === openChatId);
    const back = el('button', 'iconbtn');
    back.type = 'button';
    back.dataset.act = 'back';
    back.setAttribute('aria-label', 'Πίσω στη λίστα');
    back.append(icon('i-back'));
    const wrap = el('div', 'thread-head');
    wrap.append(el('span', 'avatar', initials(chat.name)));
    const title = el('div', 'thread-title');
    title.append(el('strong', null, chat.name));
    title.append(el('small', null, chat.role));
    wrap.append(title);
    bar.append(back, wrap, el('div', 'spacer'));
  } else {
    bar.append(el('h1', 'brand', 'Δίαυλος'), el('div', 'spacer'));
  }
  const menu = el('button', 'iconbtn');
  menu.type = 'button';
  menu.dataset.act = 'menu';
  menu.setAttribute('aria-label', 'Ρυθμίσεις και επιλογές');
  menu.append(icon('i-menu'));
  bar.append(menu);
}

function renderList() {
  const ul = $('chatlist');
  ul.replaceChildren();
  const t = now();
  for (const chat of orderChats(state.chats, state.pinned)) {
    const pinned = state.pinned.includes(chat.id);
    const li = el('li', pinned ? 'chatrow is-pinned' : 'chatrow');
    li.dataset.id = chat.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-label', `${chat.name}${pinned ? ', καρφιτσωμένη' : ''}`);
    li.append(el('span', 'avatar', initials(chat.name)));

    const body = el('div', 'rowbody');
    const top = el('div', 'rowtop');
    top.append(el('span', 'rowname', chat.name));
    if (pinned) top.append(icon('i-pin', 'pinmark'));
    top.append(el('span', 'rowtime', timeLabel(chat.lastAt, t)));

    const last = lastMessage(state.messages, chat.id);
    const prev = el('span', state.hidePreview ? 'rowprev masked' : 'rowprev');
    if (state.hidePreview) {
      prev.textContent = hiddenPreview(chat.id);
      prev.setAttribute('aria-label', 'Κρυμμένο μήνυμα');
    } else {
      prev.textContent = last ? (last.dir === 'out' ? 'Εσύ: ' : '') + last.text : 'Καμία καταγραφή';
    }
    body.append(top, prev);
    li.append(body);
    ul.append(li);
  }
}

function renderThread() {
  if (openChatId === null) return;
  const box = $('msgs');
  box.replaceChildren();
  const items = state.messages.filter((m) => m.chatId === openChatId).sort((a, b) => a.at - b.at);
  for (const m of items) {
    const b = el('div', m.dir === 'out' ? 'msg out' : 'msg in');
    b.append(document.createTextNode(m.text));
    b.append(el('span', 'meta', m.dir === 'out' ? `${clockLabel(m.at)} · τοπικά` : clockLabel(m.at)));
    box.append(b);
  }
  const sc = $('threadScroll');
  sc.scrollTop = sc.scrollHeight;
}

function syncComposer() {
  const input = $('composerInput');
  $('sendBtn').disabled = input.value.trim().length === 0;
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 118)}px`;
}

function render() {
  renderHeader();
  renderList();
  const showThread = openChatId !== null;
  $('view-thread').hidden = showThread === false;
  $('view-chats').hidden = showThread || tab !== 'chats';
  $('view-calls').hidden = showThread || tab !== 'calls';
  if (showThread) renderThread();
  for (const [id, on] of [['tab-chats', tab === 'chats'], ['tab-calls', tab === 'calls']]) {
    const b = $(id);
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  const count = state.pinned.length;
  $('pinCount').textContent = String(count);
  $('unpinAll').disabled = count === 0;
  $('previewToggle').setAttribute('aria-checked', state.hidePreview ? 'true' : 'false');
}

function openChat(id) {
  openChatId = id;
  $('composerInput').value = '';
  syncComposer();
  render();
}

function setTab(next) {
  tab = next;
  openChatId = null;
  render();
}

let press = null;

function clearPress() {
  if (press === null) return;
  clearTimeout(press.timer);
  press.row.classList.remove('pressing');
  press = null;
}

function bindList() {
  const ul = $('chatlist');

  ul.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null || e.button === 2) return;
    clearPress();
    const timer = setTimeout(() => {
      if (press === null) return;
      press.fired = true;
      press.row.classList.remove('pressing');
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch { ignoreHaptics(); } }
      openMenu(press.row, press.id);
    }, HOLD_MS);
    press = { row, id: row.dataset.id, x: e.clientX, y: e.clientY, timer, fired: false };
    row.classList.add('pressing');
  });

  ul.addEventListener('pointermove', (e) => {
    if (press === null) return;
    if (Math.abs(e.clientX - press.x) > MOVE_TOL || Math.abs(e.clientY - press.y) > MOVE_TOL) clearPress();
  });

  ul.addEventListener('pointerup', () => {
    if (press === null) return;
    const id = press.id;
    const fired = press.fired;
    clearPress();
    if (fired === false) openChat(id);
  });

  ul.addEventListener('pointercancel', clearPress);
  ul.addEventListener('scroll', clearPress, { passive: true });

  ul.addEventListener('contextmenu', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    e.preventDefault();
    clearPress();
    openMenu(row, row.dataset.id);
  });

  ul.addEventListener('keydown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(row.dataset.id); }
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); openMenu(row, row.dataset.id); }
  });
}

function ignoreHaptics() { /* δεν υπάρχει δόνηση */ }

function openMenu(row, id) {
  menuChatId = id;
  const pinned = state.pinned.includes(id);
  $('pinActionLabel').textContent = pinned ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  const menu = $('ctxMenu');
  menu.hidden = false;
  const r = row.getBoundingClientRect();
  const mw = menu.offsetWidth;
  const mh = menu.offsetHeight;
  let left = r.left + 58;
  let top = r.bottom - 8;
  if (left + mw > window.innerWidth - 10) left = window.innerWidth - mw - 10;
  if (left < 10) left = 10;
  if (top + mh > window.innerHeight - 10) top = Math.max(10, r.top - mh + 8);
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  $('pinAction').focus();
}

function closeMenu() {
  $('ctxMenu').hidden = true;
  menuChatId = null;
}

function togglePin(id) {
  const before = [...state.pinned];
  const had = state.pinned.includes(id);
  state.pinned = had ? state.pinned.filter((x) => x !== id) : [...state.pinned, id];
  save();
  render();
  const chat = state.chats.find((c) => c.id === id);
  showToast(had ? `Ξεκαρφιτσώθηκε: ${chat.name}` : `Καρφιτσώθηκε: ${chat.name}`, () => {
    state.pinned = before;
    save();
    render();
  });
}

function showToast(text, undo) {
  clearTimeout(toastTimer);
  $('toastText').textContent = text;
  undoFn = undo || null;
  $('toastUndo').hidden = typeof undo !== 'function';
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; undoFn = null; }, 5200);
}

function openDrawer() {
  $('drawer').hidden = false;
  document.body.style.overflow = 'hidden';
  $('drawerClose').focus();
}

function closeDrawer() {
  $('drawer').hidden = true;
  document.body.style.overflow = '';
  const btn = $('topbar').querySelector('[data-act="menu"]');
  if (btn) btn.focus();
}

function renderCaps() {
  const ul = $('capsList');
  ul.replaceChildren();
  for (const c of resolveCapabilities({})) {
    const li = el('li', c.supported ? 'cap ok' : 'cap');
    li.append(el('span', 'cap-dot'));
    const t = el('span', 'cap-text');
    t.append(el('strong', null, c.label));
    t.append(el('small', null, c.reason));
    li.append(t);
    ul.append(li);
  }
}

function init() {
  applyTheme();
  renderCaps();
  bindList();
  render();
  syncComposer();

  $('topbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn === null) return;
    if (btn.dataset.act === 'menu') openDrawer();
    if (btn.dataset.act === 'back') { openChatId = null; render(); }
  });

  $('tab-chats').addEventListener('click', () => setTab('chats'));
  $('tab-calls').addEventListener('click', () => setTab('calls'));

  $('drawerClose').addEventListener('click', closeDrawer);
  $('scrim').addEventListener('click', closeDrawer);

  $('themeSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.theme = btn.dataset.themeValue;
    save();
    applyTheme();
  });

  $('themeSeg').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const btns = [...$('themeSeg').querySelectorAll('.seg-btn')];
    const i = btns.findIndex((b) => b.dataset.themeValue === state.theme);
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = btns[(i + step + btns.length) % btns.length];
    state.theme = next.dataset.themeValue;
    save();
    applyTheme();
    next.focus();
  });

  $('previewToggle').addEventListener('click', () => {
    state.hidePreview = state.hidePreview === false;
    save();
    render();
  });

  $('unpinAll').addEventListener('click', () => {
    if (state.pinned.length === 0) return;
    const before = [...state.pinned];
    state.pinned = [];
    save();
    render();
    showToast(`Ξεκαρφιτσώθηκαν ${before.length} συνομιλίες`, () => {
      state.pinned = before;
      save();
      render();
    });
  });

  $('pinAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) togglePin(id);
  });

  $('toastUndo').addEventListener('click', () => {
    const fn = undoFn;
    undoFn = null;
    $('toast').hidden = true;
    clearTimeout(toastTimer);
    if (fn) fn();
  });

  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('composerInput');
    const text = input.value.trim();
    if (text.length === 0 || openChatId === null) return;
    const at = now();
    state.messages.push({ id: `m${at}-${Math.random().toString(36).slice(2, 7)}`, chatId: openChatId, dir: 'out', at, text });
    const chat = state.chats.find((c) => c.id === openChatId);
    if (chat) chat.lastAt = at;
    save();
    input.value = '';
    syncComposer();
    render();
    input.focus();
  });

  $('composerInput').addEventListener('input', syncComposer);
  $('composerInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey === false) {
      e.preventDefault();
      $('composer').requestSubmit();
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if ($('ctxMenu').hidden) return;
    if (e.target.closest('#ctxMenu') || e.target.closest('.chatrow')) return;
    closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('ctxMenu').hidden === false) { closeMenu(); return; }
    if ($('drawer').hidden === false) { closeDrawer(); return; }
    if (openChatId !== null) { openChatId = null; render(); }
  });

  window.addEventListener('resize', () => { if ($('ctxMenu').hidden === false) closeMenu(); });
}

init();
})();
