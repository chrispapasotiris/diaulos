// Κέλυφος διεπαφής. Η καθαρή λογική ζει στο ui/core.
import { initials } from './core/initials.mjs';
import { orderChats, lastMessage, timeLabel, clockLabel } from './core/chats.mjs';
import { hiddenPreview } from './core/preview.mjs';
import { resolveCapabilities } from './core/caps.mjs';
import { seedChats } from './core/seed.mjs';
import { FEATURES, GROUPS, sanitizeFeatures } from './core/settings.mjs';
import { BACKGROUNDS, PALETTES, SIZES, DENSITIES, FONT_PX, PADS, GAPS, DEFAULT_APPEARANCE, sanitizeAppearance, readableOn, hexToRgba, paletteById, displayName, avatarOf, sanitizeNickname, sanitizeNote, isHex } from './core/conversation.mjs';
import { matches, groups as fpGroups, shortLabel } from './core/verify.mjs';
import { collectProbes } from './probes.mjs';
import { sanitizeState, STATE_KEYS } from './core/state.mjs';
import { sanitizeMode } from './core/media.mjs';

const KEY = 'diaulos.ui.v3';
const HOLD_MS = 420;
const MOVE_TOL = 10;
const EPOCH_MS = 30000;
const RELAY_TTL = 600000;
const FINISHES = ['finish-flat', 'finish-metal', 'finish-neon'];

const byId = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const icon = (name, cls) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', cls ? 'ic ' + cls : 'ic');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
};
const now = () => Date.now();
const media = window.matchMedia('(prefers-color-scheme: dark)');
const probes = collectProbes();
function isNotebook() {
  const c = currentChat();
  return c !== null && c.notebook === true;
}

function visibleChats() {
  return state.chats.filter((c) => c.notebook !== true || state.features.notesEnabled);
}

function applyNotes(on) {
  const mine = state.chats.filter((c) => c.notebook === true);
  if (on && mine.length === 0) {
    state.chats.push(blankChat(seedChats(now())[0]));
    showToast('Το σημειωματάριο επέστρεψε');
    return;
  }
  if (on === false && mine.length > 0) {
    const ids = mine.map((c) => c.id);
    const gone = state.messages.filter((m) => ids.includes(m.chatId));
    const pins = state.pinned.filter((x) => ids.includes(x));
    state.chats = state.chats.filter((c) => ids.includes(c.id) === false);
    state.messages = state.messages.filter((m) => ids.includes(m.chatId) === false);
    state.pinned = state.pinned.filter((x) => ids.includes(x) === false);
    if (openChatId !== null && ids.includes(openChatId)) openChatId = null;
    showToast('Το σημειωματάριο αφαιρέθηκε', () => {
      state.chats = state.chats.concat(mine);
      state.messages = state.messages.concat(gone);
      state.pinned = state.pinned.concat(pins);
      state.features.notesEnabled = true;
      save();
      renderFeatures();
      syncAccordions();
      render();
    });
  }
}

function hexOf(bytes) {
  let s = '';
  for (const b of bytes) s += b.toString(16).padStart(2, '0');
  return s;
}


function randomHex(n) {
  const c = typeof crypto !== 'undefined' ? crypto : null;
  if (c === null || typeof c.getRandomValues !== 'function') {
    throw new Error('Δεν υπάρχει ασφαλής γεννήτρια τυχαιότητας· η λειτουργία ακυρώνεται.');
  }
  const a = new Uint8Array(n);
  c.getRandomValues(a);
  return hexOf(a);
}

function blankChat(c) {
  return { ...c, nickname: '', photo: '', note: '', verified: false, fingerprint: c.fingerprint || '', vk: c.vk || '', appearance: { ...DEFAULT_APPEARANCE } };
}

function defaults() {
  const t = now();
  return {
    theme: 'system', features: sanitizeFeatures(null), profile: { name: 'Εγώ', photo: '' },
    pinned: [], chats: seedChats(t).map(blankChat), messages: [], mediaMode: 'ask',
    alarm: { key: randomHex(32), epoch: 1 }, relay: []
  };
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: typeof raw.photo === 'string' && raw.photo.startsWith('data:image/') ? raw.photo : '',
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: typeof raw.fingerprint === 'string' ? raw.fingerprint : '',
    vk: typeof raw.vk === 'string' ? raw.vk : '',
    appearance: sanitizeAppearance(raw.appearance)
  };
}

const state = defaults();

function applyInto(target, clean) {
  for (const k of STATE_KEYS) target[k] = clean[k];
}

const VKEY = 'diaulos.vault.v1';
const IDLE_MS = 300000;
let vaultKey = null;
let vaultSalt = null;
let vaultLast = 0;

function vaultHas() {
  try { return localStorage.getItem(VKEY) !== null; } catch { return false; }
}
function vaultOpen() { return vaultKey !== null; }
function vaultTouch() { if (vaultKey) vaultLast = now(); }
function vaultLock() { vaultKey = null; }
function vaultTick() {
  if (vaultKey && now() - vaultLast >= IDLE_MS) { vaultLock(); return true; }
  return false;
}
async function vaultWrite(obj) {
  if (vaultKey === null) return;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vaultKey, new TextEncoder().encode(JSON.stringify(obj)));
  localStorage.setItem(VKEY, JSON.stringify({ v: 1, kdf: 'argon2id-65536-3-1', salt: hexOf(vaultSalt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) }));
}
async function vaultCreate(pass) {
  vaultSalt = crypto.getRandomValues(new Uint8Array(16));
  vaultKey = await deriveKey(pass, vaultSalt);
  vaultLast = now();
  await vaultWrite({});
  return {};
}
async function vaultUnlock(pass) {
  const doc = JSON.parse(localStorage.getItem(VKEY));
  if (doc.v !== 1) throw new Error('άγνωστη μορφή');
  const salt = unhex(doc.salt);
  const key = await deriveKey(pass, salt, doc.kdf);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
  vaultSalt = salt;
  vaultKey = key;
  vaultLast = now();
  return JSON.parse(new TextDecoder().decode(pt));
}
function vaultWipe() {
  try { localStorage.removeItem(VKEY); } catch { keepGoing(); }
  vaultKey = null;
}

async function ensureVault() {
  if (probes.subtleCrypto === false || probes.localStorage === false) {
    showToast('Χωρίς κρυπτογράφηση ή αποθήκευση δεν αποθηκεύεται περιεχόμενο');
  }
}
let tab = 'chats';
let openChatId = null;
let openSection = null;
let menuChatId = null;
let toastTimer = 0;
let undoFn = null;
let photoTarget = null;
let modalResolve = null;

function save() {
  if (vaultOpen() === false) return;
  vaultWrite(state).catch(() => keepGoing());
}
function keepGoing() { /* συνεχίζει χωρίς αποθήκευση */ }
function chatById(id) { return state.chats.find((c) => c.id === id) || null; }
function currentChat() { return openChatId === null ? null : chatById(openChatId); }

function effectiveTheme() {
  return state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme;
}

function applyTheme() {
  const t = effectiveTheme();
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#191d21' : '#f3f5f6');
  for (const b of byId('themeSeg').querySelectorAll('.seg-btn')) {
    const on = b.dataset.themeValue === state.theme;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
  byId('themeHint').textContent = state.theme === 'system'
    ? 'Ακολουθεί το σύστημα. Τώρα εφαρμόζεται ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.'
    : 'Κλειδωμένο σε ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.';
}
media.addEventListener('change', () => { if (state.theme === 'system') { applyTheme(); syncChatDrawer(); } });

function paintAvatar(node, source, name) {
  node.replaceChildren();
  if (source && source.startsWith('data:image/')) {
    const img = document.createElement('img');
    img.src = source;
    img.alt = '';
    node.append(img);
  } else {
    node.textContent = initials(name);
  }
}

function paintChatAvatar(node, chat, masked) {
  node.replaceChildren();
  if (chat.notebook === true) {
    node.classList.add('glyph');
    node.append(icon('i-note'));
    return;
  }
  node.classList.remove('glyph');
  const a = avatarOf(chat);
  paintAvatar(node, a.kind === 'photo' ? a.value : '', masked ? '?' : a.value);
}

function paintAvatarSlot(avatarId, addId, trashId, photo) {
  const node = byId(avatarId);
  node.replaceChildren();
  const has = typeof photo === 'string' && photo.startsWith('data:image/');
  node.classList.toggle('empty', has === false);
  if (has) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = '';
    node.append(img);
  }
  byId(addId).hidden = has;
  byId(trashId).hidden = has === false;
}

function renderHeader() {
  const bar = byId('topbar');
  bar.replaceChildren();
  const chat = currentChat();
  if (chat) {
    const back = el('button', 'iconbtn');
    back.type = 'button';
    back.dataset.act = 'back';
    back.setAttribute('aria-label', 'Πίσω στη λίστα');
    back.append(icon('i-back'));
    const wrap = el('div', 'thread-head');
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, false);
    wrap.append(av);
    const title = el('div', 'thread-title');
    title.append(el('strong', null, displayName(chat)));
    title.append(el('small', null, chat.verified ? 'επαληθευμένη ταυτότητα' : chat.role));
    wrap.append(title);
    bar.append(back, wrap, el('div', 'spacer'));
  } else {
    bar.append(el('h1', 'brand', 'Δίαυλος'), el('div', 'spacer'));
  }
  const menu = el('button', 'iconbtn');
  menu.type = 'button';
  menu.dataset.act = 'menu';
  menu.setAttribute('aria-label', chat ? 'Ρυθμίσεις αυτής της συνομιλίας' : 'Ρυθμίσεις εφαρμογής');
  menu.append(icon('i-menu'));
  bar.append(menu);
}

function renderList() {
  const ul = byId('chatlist');
  ul.replaceChildren();
  ul.classList.toggle('compact', state.features.compactList);
  const t = now();
  const shown = visibleChats();
  if (shown.length === 0) {
    const box = el('li', 'listempty');
    box.append(icon('i-chat'));
    box.append(el('strong', null, 'Καμία συνομιλία'));
    box.append(el('span', null, 'Ενεργοποίησε το σημειωματάριο από τις ρυθμίσεις για να κρατάς σημειώσεις.'));
    ul.append(box);
  }
  for (const chat of orderChats(shown, state.pinned)) {
    const pinned = state.pinned.includes(chat.id);
    const li = el('li', pinned ? 'chatrow is-pinned' : 'chatrow');
    li.dataset.id = chat.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    const shown = state.features.hideNames ? (chat.fingerprint ? shortLabel(chat.fingerprint) : 'Κρυμμένη επαφή') : displayName(chat);
    li.setAttribute('aria-label', shown + (pinned ? ', καρφιτσωμένη' : ''));
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, state.features.hideNames);
    li.append(av);
    const body = el('div', 'rowbody');
    const top = el('div', 'rowtop');
    top.append(el('span', 'rowname', shown));
    if (chat.verified) top.append(icon('i-shield', 'verifiedmark'));
    if (pinned) top.append(icon('i-pin', 'pinmark'));
    top.append(el('span', 'rowtime', timeLabel(chat.lastAt, t)));
    const last = lastMessage(state.messages, chat.id);
    const prev = el('span', state.features.hidePreview ? 'rowprev masked' : 'rowprev');
    if (state.features.hidePreview) {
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

function toHex(v, fallback) {
  if (isHex(v)) return v;
  const m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(v);
  if (!m) return fallback;
  return '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('');
}

function applyAppearance(chat) {
  const cs = getComputedStyle(document.documentElement);
  const a = sanitizeAppearance(chat ? chat.appearance : null);
  const inColor = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  const outColor = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  const inInk = isHex(a.inColor) ? readableOn(a.inColor, '#101619', '#f2f6f7') : cs.getPropertyValue('--text').trim();
  const outInk = isHex(a.outColor) ? readableOn(a.outColor, '#08252a', '#f2f6f7') : cs.getPropertyValue('--accent-ink').trim();
  for (const node of [byId('view-thread'), byId('appearPreview')]) {
    node.style.setProperty('--bubble-in', inColor);
    node.style.setProperty('--bubble-out', outColor);
    node.style.setProperty('--bubble-in-ink', inInk);
    node.style.setProperty('--bubble-out-ink', outInk);
    node.style.setProperty('--bubble-r', a.radius + 'px');
    node.style.setProperty('--bubble-pad', PADS[a.size]);
    node.style.setProperty('--bubble-font', FONT_PX[a.size] + 'px');
    node.style.setProperty('--msg-gap', GAPS[a.density] + 'px');
    node.style.setProperty('--glow-in', hexToRgba(inColor, 0.55));
    node.style.setProperty('--glow-out', hexToRgba(outColor, 0.55));
    node.classList.remove(...FINISHES);
    node.classList.add('finish-' + a.finish);
    node.dataset.bg = a.bg;
  }
  byId('threadScroll').dataset.bg = a.bg;
}

function renderThread() {
  const chat = currentChat();
  if (!chat) return;
  applyAppearance(chat);
  const box = byId('msgs');
  box.replaceChildren();
  const items = state.messages.filter((m) => m.chatId === chat.id).sort((a, b) => a.at - b.at);
  for (const m of items) {
    const b = el('div', m.dir === 'out' ? 'msg out' : 'msg in');
    b.append(document.createTextNode(m.text));
    b.append(el('span', 'meta', m.dir === 'out' ? clockLabel(m.at) + ' · τοπικά' : clockLabel(m.at)));
    box.append(b);
  }
  const warn = state.features.warnUnverified && chat.verified === false;
  byId('threadBanner').hidden = warn === false;
  byId('threadBannerText').textContent = 'Δεν έχει ανταλλαγεί ταυτότητα με αυτή την επαφή. Δεν υπάρχει αποτύπωμα για σύγκριση μέχρι να γίνει η ζεύξη.';
  syncComposer();
  const sc = byId('threadScroll');
  sc.scrollTop = sc.scrollHeight;
}

function syncComposer() {
  const input = byId('composerInput');
  input.disabled = false;
  input.placeholder = isNotebook() ? 'Γράψε μια σημείωση' : 'Γράψε μήνυμα';
  byId('sendBtn').disabled = input.value.trim().length === 0;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 118) + 'px';
}

function render() {
  renderHeader();
  renderList();
  const showThread = openChatId !== null;
  byId('view-thread').hidden = showThread === false;
  byId('view-chats').hidden = showThread || tab !== 'chats';
  byId('view-calls').hidden = showThread || tab !== 'calls';
  if (showThread) renderThread();
  for (const pair of [['tab-chats', tab === 'chats'], ['tab-calls', tab === 'calls']]) {
    const b = byId(pair[0]);
    b.classList.toggle('is-active', pair[1]);
    b.setAttribute('aria-selected', pair[1] ? 'true' : 'false');
  }
  byId('pinCount').textContent = String(state.pinned.length);
  byId('unpinAll').disabled = state.pinned.length === 0;
  renderStats();
}

function openChat(id) {
  openChatId = id;
  byId('composerInput').value = '';
  syncComposer();
  render();
}

function setTab(next) {
  closeDrawer();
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
  const ul = byId('chatlist');
  ul.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null || e.button === 2) return;
    clearPress();
    const timer = setTimeout(() => {
      if (press === null) return;
      press.fired = true;
      press.row.classList.remove('pressing');
      if (probes.vibrate) { try { navigator.vibrate(12); } catch { keepGoing(); } }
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

function openMenu(row, id) {
  menuChatId = id;
  byId('pinActionLabel').textContent = state.pinned.includes(id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  const menu = byId('ctxMenu');
  menu.hidden = false;
  const r = row.getBoundingClientRect();
  let left = r.left + 58;
  let top = r.bottom - 8;
  if (left + menu.offsetWidth > window.innerWidth - 10) left = window.innerWidth - menu.offsetWidth - 10;
  if (left < 10) left = 10;
  if (top + menu.offsetHeight > window.innerHeight - 10) top = Math.max(10, r.top - menu.offsetHeight + 8);
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  byId('pinAction').focus();
}

function closeMenu() {
  byId('ctxMenu').hidden = true;
  menuChatId = null;
}

function togglePin(id) {
  const before = [...state.pinned];
  const had = state.pinned.includes(id);
  state.pinned = had ? state.pinned.filter((x) => x !== id) : [...state.pinned, id];
  save();
  render();
  syncChatDrawer();
  showToast(had ? 'Ξεκαρφιτσώθηκε' : 'Καρφιτσώθηκε', () => { state.pinned = before; save(); render(); syncChatDrawer(); });
}

function showToast(text, undo) {
  clearTimeout(toastTimer);
  byId('toastText').textContent = text;
  undoFn = undo || null;
  byId('toastUndo').hidden = typeof undo !== 'function';
  byId('toast').hidden = false;
  toastTimer = setTimeout(() => { byId('toast').hidden = true; undoFn = null; }, 5200);
}

function ask(opts) {
  return new Promise((resolve) => {
    modalResolve = resolve;
    byId('modalTitle').textContent = opts.title;
    byId('modalText').textContent = opts.text || '';
    byId('modalField').hidden = opts.input === undefined;
    byId('modalInputLabel').textContent = opts.input ? opts.input.label : '';
    byId('modalInput').type = opts.input && opts.input.secret ? 'password' : 'text';
    byId('modalInput').value = opts.input ? opts.input.value || '' : '';
    byId('modalOk').textContent = opts.ok || 'Εντάξει';
    byId('modal').hidden = false;
    if (opts.input) byId('modalInput').focus(); else byId('modalOk').focus();
  });
}

function closeModal(value) {
  byId('modal').hidden = true;
  const r = modalResolve;
  modalResolve = null;
  if (r) r(value);
}

function openDrawer(mode) {
  const chat = currentChat();
  const resolved = mode === 'chat' && chat ? 'chat' : 'global';
  byId('globalBody').hidden = resolved !== 'global';
  byId('chatBody').hidden = resolved !== 'chat';
  byId('drawerTitle').textContent = resolved === 'chat' ? displayName(chat) : 'Ρυθμίσεις';
  byId('drawerIcon').replaceChildren(icon(resolved === 'chat' ? 'i-palette' : 'i-menu'));
  if (resolved === 'chat') syncChatDrawer(); else syncGlobalDrawer();
  byId('drawer').hidden = false;
  document.body.style.overflow = 'hidden';
  byId('drawerClose').focus();
}

function closeDrawer() {
  if (byId('drawer').hidden) return;
  byId('drawer').hidden = true;
  document.body.style.overflow = '';
}

function renderFeatures() {
  const host = byId('featureList');
  host.replaceChildren();
  for (const g of GROUPS) {
    const items = FEATURES.filter((f) => f.group === g.id);
    if (items.length === 0) continue;
    const on = items.filter((f) => state.features[f.id]).length;
    const acc = el('div', 'acc');
    const head = el('button', 'acc-head');
    head.type = 'button';
    head.dataset.section = g.id;
    head.setAttribute('aria-controls', 'acc-' + g.id);
    head.append(icon('i-chevron', 'chev'));
    head.append(el('span', null, g.label));
    head.append(el('em', 'acc-count', on + '/' + items.length));
    const panel = el('div', 'acc-panel');
    panel.id = 'acc-' + g.id;
    for (const f of items) {
      const row = el('div', 'feature');
      const txt = el('div', 'feature-text');
      txt.append(el('strong', null, f.label));
      txt.append(el('small', null, f.desc));
      const sw = el('button', 'switch');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.dataset.feature = f.id;
      sw.setAttribute('aria-checked', state.features[f.id] ? 'true' : 'false');
      sw.setAttribute('aria-label', f.label);
      sw.append(el('span'));
      row.append(txt, sw);
      panel.append(row);
    }
    acc.append(head, panel);
    host.append(acc);
  }
}

function syncAccordions() {
  for (const head of byId('globalBody').querySelectorAll('.acc-head')) {
    const on = openSection === head.dataset.section;
    head.setAttribute('aria-expanded', on ? 'true' : 'false');
    head.parentElement.classList.toggle('open', on);
    const panel = document.getElementById(head.getAttribute('aria-controls'));
    if (panel) panel.hidden = on === false;
  }
}

function renderCaps() {
  const ul = byId('capsList');
  ul.replaceChildren();
  for (const c of resolveCapabilities(probes)) {
    const li = el('li', c.supported ? 'cap ok' : 'cap');
    li.append(el('span', 'cap-dot'));
    const t = el('span', 'cap-text');
    t.append(el('strong', null, c.label));
    t.append(el('small', null, c.reason));
    li.append(t);
    ul.append(li);
  }
}

function radioItems(host) {
  return Array.from(host.querySelectorAll('[role="radio"]'));
}

function syncRadio(host) {
  const items = radioItems(host);
  if (items.length === 0) return;
  let idx = items.findIndex((x) => x.getAttribute('aria-checked') === 'true');
  if (idx < 0) idx = 0;
  items.forEach((x, i) => { x.tabIndex = i === idx ? 0 : -1; });
}

function bindRadio(host) {
  host.addEventListener('keydown', (e) => {
    const items = radioItems(host);
    if (items.length === 0) return;
    const node = e.target.closest('[role="radio"]');
    const cur = items.indexOf(node);
    if (cur < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % items.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + items.length) % items.length;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
    items[next].click();
  });
}

function currentEpoch() {
  return state.alarm.epoch + Math.floor(now() / EPOCH_MS) % 100000;
}

let alarmCache = { epoch: 0, token: '' };

async function refreshAlarm() {
  const e = currentEpoch();
  if (probes.subtleCrypto === false) { alarmCache = { epoch: e, token: '' }; return; }
  try {
    const k = await crypto.subtle.importKey('raw', unhex(state.alarm.key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('DIAULOS-BEACON-v1|' + e));
    alarmCache = { epoch: e, token: hexOf(new Uint8Array(sig)) };
  } catch {
    alarmCache = { epoch: e, token: '' };
  }
}

function renderStats() {
  const armed = state.features.alarmArmed;
  byId('alarmState').textContent = armed ? 'οπλισμένο' : 'ανενεργό';
  const a = alarmCache;
  byId('alarmToken').textContent = armed ? a.token.slice(0, 16) + '…' : '—';
  byId('alarmEpoch').textContent = String(a.epoch);
  state.relay = state.relay.filter((r) => now() - r.at < RELAY_TTL);
  byId('relayStats').textContent = state.features.relayEnabled ? state.relay.length + ' πλαίσια' : 'ανενεργή';
}

function syncMediaSeg() {
  const seg = byId('mediaSeg');
  for (const b of seg.querySelectorAll('.seg-btn')) {
    const on = b.dataset.mediaValue === state.mediaMode;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
}

function syncGlobalDrawer() {
  syncMediaSeg();
  renderFeatures();
  syncAccordions();
  renderCaps();
  byId('profileName').value = state.profile.name;
  paintAvatarSlot('profileAvatar', 'profilePhotoBtn', 'profilePhotoClear', state.profile.photo);
  byId('profileBadge').textContent = state.profile.photo ? 'φωτογραφία' : 'κενό';
  renderStats();
}

function renderPalettes(chat) {
  const seg = byId('paletteSeg');
  seg.replaceChildren();
  for (const p of PALETTES) {
    const b = el('button', 'seg-btn');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.palette = p.id;
    b.setAttribute('aria-checked', chat.appearance.palette === p.id ? 'true' : 'false');
    b.append(el('span', null, p.label));
    b.tabIndex = chat.appearance.palette === p.id ? 0 : -1;
    seg.append(b);
  }
  syncRadio(seg);
  const pal = paletteById(chat.appearance.palette);
  for (const pair of [['chipsIn', 'inColor'], ['chipsOut', 'outColor']]) {
    const host = byId(pair[0]);
    host.replaceChildren();
    for (const c of pal.colors) {
      const cls = pal.finish === 'flat' ? 'chip' : 'chip ' + pal.finish;
      const chip = el('button', cls);
      chip.type = 'button';
      chip.setAttribute('role', 'radio');
      chip.dataset.target = pair[1];
      chip.dataset.hex = c.hex;
      chip.style.backgroundColor = c.hex;
      chip.style.color = readableOn(c.hex, '#101619', '#f2f6f7');
      chip.setAttribute('aria-label', c.name);
      chip.setAttribute('aria-checked', chat.appearance[pair[1]] === c.hex ? 'true' : 'false');
      chip.tabIndex = chat.appearance[pair[1]] === c.hex ? 0 : -1;
      host.append(chip);
    }
    syncRadio(host);
  }
}

function syncChatDrawer() {
  const chat = currentChat();
  if (!chat) return;
  const a = sanitizeAppearance(chat.appearance);
  chat.appearance = a;
  const sw = byId('bgSwatches');
  sw.replaceChildren();
  for (const b of BACKGROUNDS) {
    const btn = el('button', 'swatch sw-' + b.id);
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.dataset.bg = b.id;
    btn.setAttribute('aria-checked', a.bg === b.id ? 'true' : 'false');
    btn.setAttribute('aria-label', b.label);
    btn.append(el('span', null, b.label));
    btn.tabIndex = a.bg === b.id ? 0 : -1;
    sw.append(btn);
  }
  syncRadio(sw);
  renderPalettes(chat);
  const cs = getComputedStyle(document.documentElement);
  byId('bubbleIn').value = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  byId('bubbleOut').value = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  byId('radiusRange').value = String(a.radius);
  byId('radiusVal').textContent = a.radius + 'px';
  byId('sizeRange').value = String(a.size);
  byId('sizeVal').textContent = SIZES[a.size];
  byId('densityRange').value = String(a.density);
  byId('densityVal').textContent = DENSITIES[a.density];
  byId('nickInput').value = chat.nickname;
  byId('noteInput').value = chat.note;
  paintAvatarSlot('contactAvatar', 'contactPhotoBtn', 'contactPhotoClear', chat.photo);
  if (chat.notebook === true && !chat.photo) {
    const node = byId('contactAvatar');
    node.replaceChildren();
    node.classList.add('glyph');
    node.append(icon('i-note'));
  }
  byId('fpValue').textContent = chat.fingerprint ? fpGroups(chat.fingerprint).join(' ') : '—';
  byId('fpState').textContent = chat.notebook === true
    ? 'τοπικό σημειωματάριο'
    : (chat.fingerprint ? (chat.verified ? 'επαληθευμένη' : 'μη επαληθευμένη') : 'δεν έχει ανταλλαγεί ταυτότητα');
  byId('fpVerifyBtn').disabled = chat.verified || chat.notebook === true || chat.fingerprint === '';
  byId('chatPinLabel').textContent = state.pinned.includes(chat.id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  byId('chatClearBtn').disabled = false;
  applyAppearance(chat);
}

function setAppearance(patch) {
  const chat = currentChat();
  if (!chat) return;
  chat.appearance = sanitizeAppearance({ ...chat.appearance, ...patch });
  save();
  syncChatDrawer();
  renderThread();
}

function pickPhoto(target) {
  photoTarget = target;
  byId('photoInput').value = '';
  byId('photoInput').click();
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (typeof file.size === 'number' && file.size > MAX_PHOTO_BYTES) { reject(new Error('πολύ μεγάλο αρχείο')); return; }
    const kind = typeof file.type === 'string' ? file.type : '';
    if (kind && kind.startsWith('image/') === false) { reject(new Error('δεν είναι εικόνα')); return; }
    if (kind === 'image/svg+xml') { reject(new Error('μη αποδεκτός τύπος εικόνας')); return; }
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('αποτυχία ανάγνωσης'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('μη έγκυρη εικόνα'));
      img.onload = () => {
        const size = 160;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  });
}

async function deriveKey(pass, salt, kdf) {
  const mode = typeof kdf === 'string' ? kdf : 'argon2id-65536-3-1';
  let raw;
  if (mode === 'pbkdf2-sha256-600000') {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, 256));
  } else {
    const core = await coreReady();
    raw = unhex(core.core_argon2_hex(pass, hexOf(salt), 65536, 3, 1));
  }
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function exportBackup() {
  if (probes.subtleCrypto === false) { showToast('Δεν υπάρχει κρυπτογράφηση σε αυτό το περιβάλλον'); return; }
  const res = await ask({ title: 'Εξαγωγή αντιγράφου', text: 'Το αρχείο κρυπτογραφείται με τη φράση που θα δώσεις. Χωρίς αυτή δεν ανοίγει.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εξαγωγή' });
  if (res === null) return;
  if (res.length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); return; }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(res, salt);
  const payload = new TextEncoder().encode(JSON.stringify({ kind: 'diaulos-preview-backup-v1', state }));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);
  const doc = { kind: 'diaulos-preview-backup-v1', kdf: 'argon2id-65536-3-1', salt: hexOf(salt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) };
  const blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diaulos-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('Το αντίγραφο γράφτηκε στο δίσκο');
}

function unhex(s) {
  if (typeof s !== 'string' || s.length === 0 || s.length % 2 !== 0 || /^[0-9a-fA-F]+$/.test(s) === false) {
    throw new Error('κακό hex');
  }
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function importBackup(file) {
  try {
    const doc = JSON.parse(await file.text());
    if (doc.kind !== 'diaulos-preview-backup-v1') { showToast('Άγνωστη μορφή αντιγράφου'); return; }
    const res = await ask({ title: 'Εισαγωγή αντιγράφου', text: 'Δώσε τη φράση με την οποία κρυπτογραφήθηκε. Τα τρέχοντα δεδομένα αντικαθίστανται.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εισαγωγή' });
    if (!res) return;
    const key = await deriveKey(res, unhex(doc.salt), doc.kdf);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
    const parsed = JSON.parse(new TextDecoder().decode(pt));
    const before = sanitizeState(state, defaults());
    applyInto(state, sanitizeState(parsed.state, defaults()));
    save();
    applyTheme();
    render();
    syncGlobalDrawer();
    showToast('Το αντίγραφο φορτώθηκε', () => { applyInto(state, sanitizeState(before, defaults())); save(); applyTheme(); render(); syncGlobalDrawer(); });
  } catch {
    showToast('Λάθος φράση ή κατεστραμμένο αρχείο');
  }
}

async function eraseNow() {
  const res = await ask({ title: 'Καταστροφή κλειδιού βάσης', text: 'Σβήνονται μηνύματα, φωτογραφίες και προσαρμογές. Το κλειδί συναγερμού επιβιώνει. Γράψε ΣΒΗΣΙΜΟ για επιβεβαίωση.', input: { label: 'Επιβεβαίωση' }, ok: 'Καταστροφή' });
  if (res === null) return;
  if (res !== 'ΣΒΗΣΙΜΟ') { showToast('Δεν επιβεβαιώθηκε'); return; }
  const t = now();
  state.messages = [];
  state.profile = { name: 'Εγώ', photo: '' };
  state.chats = seedChats(t).map(blankChat);
  state.pinned = [];
  state.relay = [];
  state.alarm.epoch += 1;
  if (vaultOpen()) await vaultWrite(state);
  save();
  openChatId = null;
  render();
  syncGlobalDrawer();
  showToast('Το κλειδί καταστράφηκε. Εποχή ' + state.alarm.epoch);
}

async function init() {
  window.addEventListener('error', (e) => { console.error(e && e.message); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  window.addEventListener('unhandledrejection', (e) => { console.error(e && e.reason); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  byId('modalOk').addEventListener('click', () => closeModal(byId('modalField').hidden ? true : byId('modalInput').value));
  byId('modalCancel').addEventListener('click', () => closeModal(null));
  byId('modalScrim').addEventListener('click', () => closeModal(null));
  byId('modalInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); closeModal(byId('modalInput').value); }
  });
  await ensureVault();
  for (const c of state.chats) c.appearance = sanitizeAppearance(c.appearance);
  await refreshAlarm();
  save();
  applyTheme();
  bindList();
  for (const id of ['themeSeg', 'mediaSeg', 'paletteSeg', 'chipsIn', 'chipsOut', 'bgSwatches']) bindRadio(byId(id));
  render();
  syncComposer();
  syncGlobalDrawer();
  setInterval(renderStats, 5000);
  setInterval(() => { refreshAlarm(); }, 30000);
  setInterval(() => {
    if (vaultTick() && typeof location !== 'undefined' && typeof location.reload === 'function') location.reload();
  }, 15000);
  document.addEventListener('pointerdown', vaultTouch);
  document.addEventListener('keydown', vaultTouch);

  byId('topbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn === null) return;
    if (btn.dataset.act === 'menu') openDrawer(openChatId === null ? 'global' : 'chat');
    if (btn.dataset.act === 'back') { closeDrawer(); openChatId = null; render(); }
  });

  byId('tab-chats').addEventListener('click', () => setTab('chats'));
  byId('tab-calls').addEventListener('click', () => setTab('calls'));
  byId('drawerClose').addEventListener('click', () => {
    closeDrawer();
    const btn = byId('topbar').querySelector('[data-act="menu"]');
    if (btn) btn.focus();
  });
  byId('scrim').addEventListener('click', closeDrawer);

  byId('themeSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.theme = btn.dataset.themeValue;
    save();
    applyTheme();
    syncChatDrawer();
  });

  byId('mediaSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.mediaMode = sanitizeMode(btn.dataset.mediaValue);
    save();
    syncMediaSeg();
  });

  byId('globalBody').addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (head) {
      const sec = head.dataset.section;
      openSection = openSection === sec ? null : sec;
      syncAccordions();
      return;
    }
    const sw = e.target.closest('.switch');
    if (sw === null) return;
    const fid = sw.dataset.feature;
    state.features[fid] = !state.features[fid];
    if (fid === 'notesEnabled') applyNotes(state.features[fid]);
    save();
    renderFeatures();
    syncAccordions();
    render();
  });

  byId('profileName').addEventListener('change', () => {
    state.profile.name = sanitizeNickname(byId('profileName').value) || 'Εγώ';
    byId('profileName').value = state.profile.name;
    save();
    syncGlobalDrawer();
    showToast('Το όνομα αποθηκεύτηκε');
  });
  byId('profilePhotoBtn').addEventListener('click', () => pickPhoto('profile'));
  byId('profilePhotoClear').addEventListener('click', () => {
    state.profile.photo = '';
    save();
    syncGlobalDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('unpinAll').addEventListener('click', () => {
    if (state.pinned.length === 0) return;
    const before = [...state.pinned];
    state.pinned = [];
    save();
    render();
    showToast('Ξεκαρφιτσώθηκαν ' + before.length, () => { state.pinned = before; save(); render(); });
  });

  byId('exportBtn').addEventListener('click', () => { exportBackup(); });
  byId('importBtn').addEventListener('click', () => { byId('importInput').value = ''; byId('importInput').click(); });
  byId('eraseBtn').addEventListener('click', () => { eraseNow(); });
  byId('importInput').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importBackup(f);
  });

  byId('photoInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const data = await readPhoto(f);
      if (photoTarget === 'profile') {
        state.profile.photo = data;
        save();
        syncGlobalDrawer();
      } else {
        const chat = chatById(photoTarget);
        if (chat) { chat.photo = data; save(); render(); syncChatDrawer(); }
      }
      showToast('Η φωτογραφία αποθηκεύτηκε τοπικά');
    } catch {
      showToast('Δεν διαβάστηκε η εικόνα');
    }
  });

  byId('bgSwatches').addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (btn === null) return;
    setAppearance({ bg: btn.dataset.bg });
  });
  byId('paletteSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    const pal = paletteById(btn.dataset.palette);
    setAppearance({ palette: pal.id, inColor: pal.pick.in, outColor: pal.pick.out });
  });
  for (const hostId of ['chipsIn', 'chipsOut']) {
    byId(hostId).addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip === null) return;
      const patch = {};
      patch[chip.dataset.target] = chip.dataset.hex;
      setAppearance(patch);
    });
  }
  byId('bubbleIn').addEventListener('input', () => setAppearance({ inColor: byId('bubbleIn').value }));
  byId('bubbleOut').addEventListener('input', () => setAppearance({ outColor: byId('bubbleOut').value }));
  byId('radiusRange').addEventListener('input', () => setAppearance({ radius: byId('radiusRange').value }));
  byId('sizeRange').addEventListener('input', () => setAppearance({ size: byId('sizeRange').value }));
  byId('densityRange').addEventListener('input', () => setAppearance({ density: byId('densityRange').value }));
  byId('appearReset').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    const before = { ...chat.appearance };
    chat.appearance = { ...DEFAULT_APPEARANCE };
    save();
    syncChatDrawer();
    renderThread();
    showToast('Η εμφάνιση επανήλθε', () => { chat.appearance = before; save(); syncChatDrawer(); renderThread(); });
  });

  byId('nickInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.nickname = sanitizeNickname(byId('nickInput').value);
    save();
    render();
    syncChatDrawer();
    byId('drawerTitle').textContent = displayName(chat);
    showToast('Το ψευδώνυμο αποθηκεύτηκε');
  });
  byId('noteInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.note = sanitizeNote(byId('noteInput').value);
    save();
    showToast('Η σημείωση αποθηκεύτηκε');
  });
  byId('contactPhotoBtn').addEventListener('click', () => { if (openChatId) pickPhoto(openChatId); });
  byId('contactPhotoClear').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.photo = '';
    save();
    render();
    syncChatDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('fpVerifyBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Σύγκριση αποτυπώματος', text: 'Διάβασε από άλλη δίοδο και πληκτρολόγησε: ' + fpGroups(chat.fingerprint).join(' '), input: { label: 'Αποτύπωμα' }, ok: 'Σύγκριση' });
    if (!res) return;
    if (matches(chat.fingerprint, res)) {
      chat.verified = true;
      save();
      render();
      syncChatDrawer();
      showToast('Η ταυτότητα επαληθεύτηκε');
    } else {
      showToast('Δεν ταιριάζει. Μην συνεχίσεις τη συνομιλία.');
    }
  });

  byId('chatPinBtn').addEventListener('click', () => { if (openChatId) togglePin(openChatId); });
  byId('chatClearBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Εκκαθάριση μηνυμάτων', text: 'Σβήνονται μόνο τα μηνύματα αυτής της συνομιλίας. Μπορείς να αναιρέσεις αμέσως μετά.', ok: 'Εκκαθάριση' });
    if (res === null) return;
    const removed = state.messages.filter((m) => m.chatId === chat.id);
    state.messages = state.messages.filter((m) => m.chatId !== chat.id);
    save();
    render();
    showToast('Σβήστηκαν ' + removed.length + ' μηνύματα', () => { state.messages = state.messages.concat(removed); save(); render(); });
  });

  byId('pinAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) togglePin(id);
  });
  byId('openSettingsAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) { openChat(id); openDrawer('chat'); }
  });


  byId('toastUndo').addEventListener('click', () => {
    const fn = undoFn;
    undoFn = null;
    byId('toast').hidden = true;
    clearTimeout(toastTimer);
    if (fn) fn();
  });

  byId('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = byId('composerInput');
    const text = input.value.trim();
    if (text.length === 0 || openChatId === null) return;
    const at = now();
    const id = 'm' + at + '-' + randomHex(8);
    state.messages.push({ id, chatId: openChatId, dir: 'out', at, text });
    const chat = chatById(openChatId);
    if (chat) chat.lastAt = at;
    if (state.features.relayEnabled) state.relay.push({ id, chatId: openChatId, at });
    save();
    input.value = '';
    syncComposer();
    render();
    input.focus();
  });
  byId('composerInput').addEventListener('input', syncComposer);
  byId('composerInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey === false) { e.preventDefault(); byId('composer').requestSubmit(); }
  });

  document.addEventListener('pointerdown', (e) => {
    if (byId('ctxMenu').hidden) return;
    if (e.target.closest('#ctxMenu') || e.target.closest('.chatrow')) return;
    closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (byId('modal').hidden === false) { closeModal(null); return; }
    if (byId('ctxMenu').hidden === false) { closeMenu(); return; }
    if (byId('drawer').hidden === false) { closeDrawer(); return; }
    if (openChatId !== null) { openChatId = null; render(); }
  });
  window.addEventListener('resize', () => { if (byId('ctxMenu').hidden === false) closeMenu(); });
}

init();

// Η φράση ζητείται μόνο όταν ανοίγει συνομιλία με άλλον. Ποτέ στο άνοιγμα.
// Μία φορά ανά συνεδρία: όσο η εφαρμογή μένει ανοιχτή, δεν ξαναζητείται.
async function requirePhrase() {
  if (vaultKey !== null) return true;
  for (;;) {
    const exists = vaultHas();
    const res = await ask({
      title: exists ? 'Ξεκλείδωμα' : 'Νέα φράση πρόσβασης',
      text: exists
        ? 'Δώσε τη φράση σου. Ζητείται μία φορά ανά άνοιγμα της εφαρμογής.'
        : 'Διάλεξε φράση τουλάχιστον 12 χαρακτήρων. Χωρίς αυτή δεν ανακτάται.',
      input: { label: 'Φράση', secret: true },
      ok: exists ? 'Ξεκλείδωμα' : 'Δημιουργία'
    });
    if (res === null) return false;
    if (exists) {
      try {
        const stored = await vaultUnlock(res);
        applyInto(state, sanitizeState(stored, defaults()));
        render();
        showToast('Ξεκλειδώθηκε');
        return true;
      } catch (err) {
        void err;
        showToast('Λάθος φράση');
      }
      continue;
    }
    if (String(res).length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); continue; }
    try {
      const stored = await vaultCreate(res);
      applyInto(state, sanitizeState(stored, defaults()));
      save();
      render();
      showToast('Το κλειδί δημιουργήθηκε');
      return true;
    } catch (err) {
      showToast('Αποτυχία δημιουργίας: ' + (err && err.message ? err.message : String(err)));
    }
  }
}
globalThis.__diaulosPhrase = requirePhrase;

// Πύλη στη συνομιλία με άλλον, όχι στο σημειωματάριο.
(function () {
  let bypass = false;
  function chatOf(row) {
    const id = row.dataset ? (row.dataset.id || row.dataset.chat || row.dataset.chatId) : null;
    if (id) return chatById(id);
    const list = byId('chatlist');
    if (!list) return null;
    const idx = Array.prototype.indexOf.call(list.children, row);
    const ordered = state.chats.slice().sort((x, y) => (y.lastAt || 0) - (x.lastAt || 0));
    return idx >= 0 && idx < ordered.length ? ordered[idx] : null;
  }
  function gate(ev) {
    if (bypass === true) return;
    const row = ev.target && ev.target.closest ? ev.target.closest('.chatrow') : null;
    if (!row) return;
    const chat = chatOf(row);
    if (!chat) return;
    if (vaultKey !== null) return;
    if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
    if (typeof ev.preventDefault === 'function') ev.preventDefault();
    requirePhrase().then(function (ok) {
      if (ok !== true) return;
      bypass = true;
      try { row.click(); } finally { bypass = false; }
    });
  }
  const list = byId('chatlist');
  if (list) {
    list.addEventListener('pointerup', gate, true);
    list.addEventListener('click', gate, true);
  }
})();

globalThis.__diaulosChat = function () { return openChatId === null ? null : chatById(openChatId); };
globalThis.__diaulosChats = function () { return state.chats; };
