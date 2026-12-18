// Εκτελεί πραγματικά το bundle σε Node με ελάχιστο DOM, ώστε να πιάνονται
// σφάλματα χρόνου εκτέλεσης που δεν φαίνονται σε στατικό έλεγχο.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const html = readFileSync(join('ui', 'index.html'), 'utf8');
const knownIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const failures = [];
process.on('unhandledRejection', (e) => failures.push('απόρριψη υπόσχεσης: ' + (e && e.message ? e.message : String(e))));

function matches(node, sel) {
  if (sel.startsWith('.')) return node.classList.contains(sel.slice(1));
  if (sel.startsWith('#')) return node.id === sel.slice(1);
  const attr = /^\[([^\]=]+)(?:="([^"]*)")?\]$/.exec(sel);
  if (attr) {
    const key = attr[1];
    const val = attr[2];
    const have = key.startsWith('data-') ? node.dataset[key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] : node.attrs[key];
    if (have === undefined || have === null) return false;
    return val === undefined ? true : String(have) === val;
  }
  return node.tag === sel;
}

function descendants(node, out) {
  for (const c of node.children) { out.push(c); descendants(c, out); }
  return out;
}

function makeEl(tag) {
  const classes = new Set();
  const node = {
    tag, id: '', attrs: {}, dataset: {}, children: [], parentElement: null,
    hidden: false, disabled: false, tabIndex: 0, value: '', placeholder: '', type: '',
    scrollTop: 0, scrollHeight: 400, offsetWidth: 200, offsetHeight: 80, files: null,
    handlers: {},
    style: { setProperty(k, v) { this[k] = v; } },
    classList: {
      add(...c) { c.forEach((x) => classes.add(x)); },
      remove(...c) { c.forEach((x) => classes.delete(x)); },
      contains(c) { return classes.has(c); },
      toggle(c, on) { if (on === undefined) { classes.has(c) ? classes.delete(c) : classes.add(c); } else if (on) classes.add(c); else classes.delete(c); }
    },
    get className() { return [...classes].join(' '); },
    set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach((c) => classes.add(c)); },
    set textContent(v) { node.children = []; node._text = String(v); },
    get textContent() { return node._text || ''; },
    append(...kids) { for (const k of kids) { k.parentElement = node; node.children.push(k); } },
    replaceChildren(...kids) { node.children = []; node.append(...kids); },
    setAttribute(k, v) { node.attrs[k] = String(v); if (k === 'id') node.id = String(v); if (k === 'class') node.className = v; },
    getAttribute(k) { return node.attrs[k] === undefined ? null : node.attrs[k]; },
    addEventListener(t, fn) { (node.handlers[t] = node.handlers[t] || []).push(fn); },
    removeEventListener() {},
    querySelectorAll(sel) { return descendants(node, []).filter((n) => matches(n, sel)); },
    querySelector(sel) { return node.querySelectorAll(sel)[0] || null; },
    closest(sel) { let n = node; while (n) { if (matches(n, sel)) return n; n = n.parentElement; } return null; },
    getBoundingClientRect() { return { left: 10, top: 60, right: 320, bottom: 110, width: 310, height: 50 }; },
    focus() {}, click() { dispatch(node, 'click', {}); },
    getContext() { return { drawImage() {} }; },
    toDataURL() { return 'data:image/jpeg;base64,AA'; },
    requestSubmit() { dispatch(node, 'submit', {}); }
  };
  return node;
}

const byIdMap = new Map();
function elFor(id) {
  if (byIdMap.has(id)) return byIdMap.get(id);
  if (knownIds.has(id) === false) return null;
  const n = makeEl('div');
  n.id = id;
  byIdMap.set(id, n);
  return n;
}

function dispatch(target, type, extra) {
  const ev = { target, button: 0, clientX: 0, clientY: 0, key: '', shiftKey: false, preventDefault() {}, stopPropagation() {}, ...extra };
  let n = target;
  while (n) {
    for (const fn of n.handlers[type] || []) fn(ev);
    n = n.parentElement;
  }
}

const documentElement = makeEl('html');
const body = makeEl('body');
const documentStub = {
  documentElement, body,
  getElementById: elFor,
  createElement: makeEl,
  createElementNS: (_ns, tag) => makeEl(tag),
  createTextNode: (t) => { const n = makeEl('#text'); n.textContent = t; return n; },
  querySelector: () => makeEl('meta'),
  addEventListener() {},
  handlers: {}
};

const store = new Map();
const ctx = {
  document: documentStub,
  window: {
    matchMedia: () => ({ matches: true, addEventListener() {} }),
    addEventListener() {}, innerWidth: 480, innerHeight: 900
  },
  navigator: { vibrate: () => true },
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  },
  getComputedStyle: () => ({ getPropertyValue: (k) => ({ '--surface': '#1e2328', '--accent': '#2ba3b0', '--text': '#e9edef', '--accent-ink': '#08252a' }[k] || '') }),
  crypto: webcrypto,
  TextEncoder, TextDecoder, Blob, URL,
  FileReader: class { readAsDataURL() {} },
  Image: class { set src(_v) {} },
  setTimeout, clearTimeout, setInterval: () => 0, clearInterval,
  console
};
ctx.globalThis = ctx;
vm.createContext(ctx);

const bundle = readFileSync(join('ui', 'bundle.js'), 'utf8')
  .replace('function coreReady() {', 'globalThis.__coreReady = coreReady;\nfunction coreReady() {');
try {
  vm.runInContext(bundle, ctx, { filename: 'bundle.js' });
} catch (e) {
  failures.push('το bundle έσκασε: ' + e.message);
}

if (typeof ctx.__coreReady === 'function') {
  try { await ctx.__coreReady(); } catch (e) { failures.push('ο πυρήνας δεν ξεκινά: ' + (e && e.message ? e.message : String(e))); }
} else {
  failures.push('δεν υπάρχει πύλη προς τον πυρήνα στο bundle');
}

let pressed = false;
for (let i = 0; i < 120; i += 1) {
  const modal = elFor('modal');
  if (modal && modal.hidden === false) {
    if (pressed === false) {
      const inp = elFor('modalInput');
      if (inp) inp.value = 'δοκιμαστική φράση πρόσβασης';
      dispatch(elFor('modalOk'), 'click', {});
      pressed = true;
    }
  } else {
    pressed = false;
  }
  const l = elFor('chatlist');
  if (l && l.children.length === 1) break;
  await new Promise((r) => setTimeout(r, 100));
}

const list = elFor('chatlist');
const msgs = elFor('msgs');
const drawer = elFor('drawer');
const chatBody = elFor('chatBody');
const topbar = elFor('topbar');

if (!list || list.children.length !== 1) failures.push('η λίστα δεν έχει μία συνομιλία: ' + (list ? list.children.length : 'null'));
if (!list || list.children.length !== 1) {
  for (const id of ['toast', 'modalText', 'modalTitle', 'lockNote', 'modalErr']) {
    const n = elFor(id);
    if (n && n.textContent) failures.push('σήμανση ' + id + ': ' + n.textContent);
  }
  const m = elFor('modal');
  failures.push('modal κρυμμένο: ' + (m ? m.hidden : 'null'));
}

if (list && list.children.length === 1) {
  const row = list.children[0];
  dispatch(row, 'pointerdown', {});
  dispatch(row, 'pointerup', {});
  // περιμένει το ξεκλείδωμα: η φράση ζητείται στο πρώτο άνοιγμα συνομιλίας
  let sent = false;
  for (let k = 0; k < 80; k += 1) {
    const m = elFor('modal');
    if (m && m.hidden === false) {
      if (sent === false) {
        const inp = elFor('modalInput');
        if (inp) inp.value = 'δοκιμαστική φράση πρόσβασης';
        dispatch(elFor('modalOk'), 'click', {});
        sent = true;
      }
    } else { sent = false; }
    const ci = elFor('composerInput');
    if (ci && ci.disabled === false && elFor('msgs')) break;
    await new Promise((r) => setTimeout(r, 60));
  }
  if (msgs.children.length !== 0) failures.push('το σημειωματάριο δεν είναι άδειο: ' + msgs.children.length);
  const input = elFor('composerInput');
  if (input.disabled !== false) failures.push('το σημειωματάριο δεν δέχεται γραφή');
  input.value = 'πρώτη σημείωση';
  dispatch(elFor('composer'), 'submit', {});
  if (msgs.children.length !== 1) failures.push('η σημείωση δεν γράφτηκε: ' + msgs.children.length);
  const menuBtn = topbar.querySelector('[data-act="menu"]');
  if (!menuBtn) failures.push('δεν υπάρχει κουμπί ρυθμίσεων μέσα στη συνομιλία');
  else {
    dispatch(menuBtn, 'click', {});
    if (drawer.hidden !== false) failures.push('οι ρυθμίσεις συνομιλίας δεν άνοιξαν');
    if (chatBody.hidden !== false) failures.push('ανοιξε λάθος σώμα ρυθμίσεων');
    const swatches = elFor('bgSwatches');
    if (!swatches || swatches.children.length !== 6) failures.push('λείπουν τα φόντα');
    const chips = elFor('chipsIn');
    if (!chips || chips.children.length !== 8) failures.push('λείπουν τα χρώματα παλέτας');
  }
}

if (failures.length) {
  for (const f of failures) console.error('ui-run: ' + f);
  process.exit(1);
}
console.log('ui-run: λίστα, νήμα και ρυθμίσεις συνομιλίας δουλεύουν πραγματικά');
