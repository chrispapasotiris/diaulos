// Οι ειδοποιήσεις κλείνουν. Ποτέ δεν αφαιρείται δομικό στοιχείο της εφαρμογής.
(function () {
  var PREFIXES = ['Τοπική προβολή', 'Δεν έχει ανταλλαγεί ταυτότητα'];
  var GUARD = ['msgs', 'composer', 'composerInput', 'chatlist', 'tabbar', 'topbar', 'drawer', 'chatBody', 'modal', 'ctFab', 'ctPanel'];
  var dismissed = Object.create(null);
  var st = document.createElement('style');
  st.textContent = [
    '.nt-box{position:relative;transition:transform .22s cubic-bezier(.22,.61,.36,1),opacity .22s ease;touch-action:pan-y;padding-right:36px}',
    '.nt-x{position:absolute;top:5px;right:5px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;',
    '  border:0;border-radius:7px;background:transparent;color:inherit;opacity:.5;cursor:pointer;line-height:0;padding:0}',
    '.nt-x:hover{opacity:1;background:rgba(255,255,255,.08)}',
    '.nt-gone{transform:translateX(108%);opacity:0}'
  ].join('');
  document.head.appendChild(st);

  function protectedNode(el) {
    if (!el || el === document.body) return true;
    if (el.id && GUARD.indexOf(el.id) >= 0) return true;
    for (var i = 0; i < GUARD.length; i += 1) if (el.querySelector && el.querySelector('#' + GUARD[i])) return true;
    return false;
  }
  function starts(el) {
    var t = (el.textContent || '').trim();
    return PREFIXES.some(function (p) { return t.indexOf(p) === 0; });
  }
  function deepest(el) {
    var cur = el;
    for (;;) {
      var kids = cur.children || [];
      var next = null;
      for (var i = 0; i < kids.length; i += 1) if (starts(kids[i])) { next = kids[i]; break; }
      if (!next) return cur;
      cur = next;
    }
  }
  function boxOf(el) {
    var cur = deepest(el);
    while (cur.parentElement && cur.parentElement !== document.body
           && starts(cur.parentElement) && !protectedNode(cur.parentElement)) cur = cur.parentElement;
    return cur;
  }
  function shut(box, k, dir) {
    dismissed[k] = true;
    box.classList.add('nt-gone');
    if (dir) box.style.transform = 'translateX(' + dir + '108%)';
    setTimeout(function () { if (box.parentElement) box.parentElement.removeChild(box); }, 220);
  }
  function decorate(box) {
    var k = (box.textContent || '').trim().slice(0, 22);
    if (dismissed[k]) { if (box.parentElement) box.parentElement.removeChild(box); return; }
    if (box.dataset.nt === '1') return;
    box.dataset.nt = '1';
    box.classList.add('nt-box');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'nt-x';
    x.setAttribute('aria-label', 'Κλείσιμο ειδοποίησης');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.addEventListener('click', function (e) { e.stopPropagation(); shut(box, k, ''); });
    box.appendChild(x);
    var sx = 0, dx = 0, drag = false, taps = 0, last = 0;
    box.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.nt-x')) return;
      drag = true; sx = e.clientX; dx = 0; box.style.transition = 'none';
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return;
      dx = e.clientX - sx;
      box.style.transform = 'translateX(' + dx + 'px)';
      box.style.opacity = String(Math.max(.3, 1 - Math.abs(dx) / 200));
    });
    function up() {
      if (!drag) return;
      drag = false; box.style.transition = '';
      if (Math.abs(dx) > 60) { shut(box, k, dx < 0 ? '-' : ''); return; }
      box.style.transform = ''; box.style.opacity = '';
      var t = Date.now();
      taps = t - last < 500 ? taps + 1 : 1;
      last = t;
      if (taps >= 3) { taps = 0; shut(box, k, ''); }
    }
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
  }
  function sweep() {
    var chat = typeof globalThis.__diaulosChat === 'function' ? globalThis.__diaulosChat() : null;
    var notebook = chat ? chat.notebook === true : false;
    var all = document.querySelectorAll('div,section,p,aside');
    for (var i = 0; i < all.length; i += 1) {
      var el = all[i];
      if (el.dataset && el.dataset.nt === '1') continue;
      if (!starts(el)) continue;
      var box = boxOf(el);
      if (protectedNode(box)) continue;
      if (notebook) { if (box.parentElement) box.parentElement.removeChild(box); continue; }
      decorate(box);
    }
  }
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; sweep(); });
  }).observe(document.body, { childList: true, subtree: true });
  sweep();
})();
