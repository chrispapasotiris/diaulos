// Ελάχιστο DOM για εκτέλεση του bundle σε Node, με ελεγχόμενο ρολόι,
// σύλληψη intervals και μετρητές Blob ώστε να μετριέται τι γράφεται πραγματικά.
import { webcrypto } from 'node:crypto';

export function makeEnv(html, opts = {}) {
  const knownIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const clock = { t: opts.start || 1700000000000 };
  const store = opts.store || new Map();
  const intervals = [];
  const counters = { blobs: 0, reloads: 0 };

  function matches(node, sel) {
    if (sel.startsWith('.')) return node.classList.contains(sel.slice(1));
    if (sel.startsWith('#')) return node.id === sel.slice(1);
    const attr = /^\[([^\]=]+)(?:="([^"]*)")?\]$/.exec(sel);
    if (attr) {
      const key = attr[1];
      const val = attr[2];
      const have = key.startsWith('data-')
        ? node.dataset[key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())]
        : node.attrs[key];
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
    if (!target) return;
    const ev = { target, button: 0, clientX: 0, clientY: 0, key: '', shiftKey: false, preventDefault() {}, ...extra };
    let n = target;
    while (n) {
      for (const fn of n.handlers[type] || []) fn(ev);
      n = n.parentElement;
    }
  }
  class FakeDate extends Date {
    static now() { return clock.t; }
  }
  class CountedBlob extends Blob {
    constructor(...a) { super(...a); counters.blobs += 1; }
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
    addEventListener(t, fn) { (documentStub.handlers[t] = documentStub.handlers[t] || []).push(fn); },
    handlers: {}
  };
  const ctx = {
    document: documentStub,
    window: { matchMedia: () => ({ matches: true, addEventListener() {} }), addEventListener() {}, innerWidth: 480, innerHeight: 900 },
    navigator: { vibrate: () => true },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    getComputedStyle: () => ({ getPropertyValue: (k) => ({ '--surface': '#1e2328', '--accent': '#2ba3b0', '--text': '#e9edef', '--accent-ink': '#08252a' }[k] || '') }),
    crypto: webcrypto,
    TextEncoder, TextDecoder, Blob: CountedBlob, URL,
    FileReader: class { readAsDataURL() {} },
    Image: class { set src(_v) {} },
    Date: FakeDate,
    setTimeout, clearTimeout,
    setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
    clearInterval() {},
    location: { reload() { counters.reloads += 1; } },
    console
  };
  ctx.globalThis = ctx;
  return { ctx, elFor, dispatch, store, intervals, counters, clock, documentStub };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function waitUntil(fn, limit = 12000) {
  const t0 = Date.now();
  for (;;) {
    if (fn()) return true;
    if (Date.now() - t0 > limit) return false;
    await sleep(60);
  }
}

export async function answerModal(env, text, limit = 12000) {
  const shown = await waitUntil(() => {
    const m = env.elFor('modal');
    return m && m.hidden === false;
  }, limit);
  if (!shown) return false;
  env.elFor('modalInput').value = text;
  env.dispatch(env.elFor('modalOk'), 'click', {});
  return true;
}
