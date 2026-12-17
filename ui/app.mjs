// Κέλυφος διεπαφής. Η καθαρή λογική ζει στο ui/core.
// Καμία κλήση δικτύου, κανένα ψεύτικο «παραδόθηκε», κανένα άδειο κουμπί.

import { initials } from './core/initials.mjs';
import { orderChats, lastMessage, timeLabel, clockLabel } from './core/chats.mjs';
import { hiddenPreview } from './core/preview.mjs';
import { resolveCapabilities } from './core/caps.mjs';
import { seedChats, seedMessages } from './core/seed.mjs';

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
