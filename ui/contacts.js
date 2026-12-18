// Σπιράλ τετράδιο επαφών, μόνο στην αρχική οθόνη. Αποχρώσεις πετρολ, όχι λευκό.
(function () {
  function book(size) {
    return '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '" fill="none" stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="11.5" y="5.5" width="22" height="29" rx="3.2" fill="rgba(18,128,140,.18)" stroke="#0f7683" stroke-width="1.8"/>'
      + '<path d="M16.4 5.5v29" stroke="#0f7683" stroke-width="1.3" opacity=".55"/>'
      + '<g stroke="#12808c" stroke-width="1.7">'
      + '<path d="M9.4 9.6h4.6"/><path d="M9.4 15.2h4.6"/><path d="M9.4 20.8h4.6"/>'
      + '<path d="M9.4 26.4h4.6"/><path d="M9.4 32h4.6"/></g>'
      + '<g stroke="#12808c" stroke-width="1.3" opacity=".8">'
      + '<path d="M9.4 9.6a1.9 1.9 0 0 0 0 3.8"/><path d="M9.4 15.2a1.9 1.9 0 0 0 0 3.8"/>'
      + '<path d="M9.4 20.8a1.9 1.9 0 0 0 0 3.8"/><path d="M9.4 26.4a1.9 1.9 0 0 0 0 3.8"/></g>'
      + '<circle cx="25.2" cy="16.4" r="3.3" stroke="#1a9aa8" stroke-width="1.8"/>'
      + '<path d="M19.8 26.2c.6-3.4 2.7-5.1 5.4-5.1s4.8 1.7 5.4 5.1" stroke="#1a9aa8" stroke-width="1.8"/>'
      + '</svg>';
  }
  var css = document.createElement('style');
  css.textContent = [
    '#ctFab{position:fixed;right:16px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:45;',
    '  width:48px;height:48px;display:none;align-items:center;justify-content:center;',
    '  background:none;border:0;padding:0;cursor:pointer;line-height:0;transition:transform .2s ease}',
    '#ctFab.on{display:flex}',
    '#ctFab:hover{transform:translateY(-2px)}',
    '#ctFab:active{transform:translateY(0) scale(.96)}',
    '#ctFab:focus-visible{outline:2px solid #12808c;outline-offset:4px;border-radius:10px}',
    '#ctFab b{position:absolute;top:0;right:0;min-width:16px;height:16px;border-radius:8px;',
    '  background:#12808c;color:#04222a;font:700 10px/16px ui-monospace,monospace;text-align:center;padding:0 4px}',
    '#ctScrim{position:fixed;inset:0;z-index:60;background:rgba(6,14,17,.55);backdrop-filter:blur(3px);opacity:0;transition:opacity .2s}',
    '#ctPanel{position:fixed;z-index:61;left:50%;top:50%;transform:translate(-50%,-46%) scale(.97);opacity:0;',
    '  width:min(430px,92vw);max-height:74vh;display:flex;flex-direction:column;overflow:hidden;',
    '  background:var(--surface,#1e2328);color:var(--text,#e9edef);',
    '  border:1px solid rgba(18,128,140,.4);border-radius:18px;box-shadow:0 26px 60px -34px rgba(0,0,0,.6);',
    '  transition:opacity .2s,transform .22s cubic-bezier(.22,.61,.36,1)}',
    '#ctScrim.on,#ctPanel.on{opacity:1}#ctPanel.on{transform:translate(-50%,-50%) scale(1)}',
    '.ct-h{display:flex;align-items:center;gap:11px;padding:14px 15px 11px;border-bottom:1px solid rgba(18,128,140,.24)}',
    '.ct-h b{display:block;font:650 13.5px/1.2 system-ui,sans-serif;color:var(--text,#e9edef)}',
    '.ct-h small{display:block;font:400 11px/1.3 system-ui,sans-serif;margin-top:3px;color:#1a9aa8}',
    '.ct-x{margin-left:auto;width:29px;height:29px;border:0;border-radius:9px;background:transparent;cursor:pointer;line-height:0;color:#1a9aa8}',
    '.ct-x:hover{background:rgba(18,128,140,.14);color:#12808c}',
    '.ct-b{overflow:auto;padding:14px 15px 18px;scrollbar-width:thin;scrollbar-color:#12808c rgba(125,145,155,.14)}',
    '.ct-b::-webkit-scrollbar{width:9px}',
    '.ct-b::-webkit-scrollbar-track{background:rgba(125,145,155,.14);border-radius:9px}',
    '.ct-b::-webkit-scrollbar-thumb{background:#12808c;border-radius:9px;border:2px solid var(--surface,#1e2328)}',
    '.ct-b::-webkit-scrollbar-thumb:hover{background:#1a9aa8}',
    '.ct-e{display:flex;flex-direction:column;align-items:center;text-align:center;gap:13px;padding:20px 6px 8px}',
    '.ct-e p{margin:0;font:400 12.5px/1.65 system-ui,sans-serif;max-width:33ch;color:var(--text,#e9edef);opacity:.72}',
    '.ct-i{display:flex;align-items:center;gap:11px;padding:10px;border-radius:12px;margin-bottom:8px;',
    '  background:rgba(18,128,140,.09);border:1px solid rgba(18,128,140,.2)}',
    '.ct-i b{font:600 13px/1.2 system-ui,sans-serif;color:var(--text,#e9edef)}',
    '.ct-i span{display:block;font:400 10.5px/1.3 ui-monospace,monospace;margin-top:3px;color:#1a9aa8}',
    '.ct-d{width:9px;height:9px;border-radius:50%;flex:0 0 auto}',
    '@media (max-width:520px){#ctPanel{left:0;right:0;top:auto;bottom:0;width:100%;max-height:82vh;',
    '  border-radius:20px 20px 0 0;transform:translateY(16px)}#ctPanel.on{transform:translateY(0)}}'
  ].join('');
  document.head.appendChild(css);

  function peers() {
    var l = typeof globalThis.__diaulosChats === 'function' ? globalThis.__diaulosChats() : [];
    return (l || []).filter(function (c) { return c && c.notebook !== true; });
  }
  function home() {
    var chat = typeof globalThis.__diaulosChat === 'function' ? globalThis.__diaulosChat() : null;
    if (chat !== null && chat !== undefined) return false;
    var ids = ['drawer', 'modal', 'ctxMenu'];
    for (var i = 0; i < ids.length; i += 1) {
      var el = document.getElementById(ids[i]);
      if (el && el.hidden === false) return false;
    }
    return true;
  }
  function fab() {
    if (document.getElementById('ctFab')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'ctFab';
    b.setAttribute('aria-label', 'Τετράδιο επαφών');
    b.setAttribute('title', 'Τετράδιο επαφών');
    b.innerHTML = book(40);
    b.addEventListener('click', open);
    document.body.appendChild(b);
  }
  function tick() {
    var b = document.getElementById('ctFab');
    if (!b) return;
    var show = home();
    b.classList.toggle('on', show);
    if (!show) { shut(); return; }
    var n = peers().length;
    var badge = b.querySelector('b');
    if (n === 0) { if (badge) badge.remove(); return; }
    if (!badge) { badge = document.createElement('b'); b.appendChild(badge); }
    badge.textContent = String(n);
  }
  function esc(e) { if (e.key === 'Escape') shut(); }
  function shut() {
    document.removeEventListener('keydown', esc);
    ['ctPanel', 'ctScrim'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }
  function open() {
    shut();
    var items = peers();
    var scrim = document.createElement('div');
    scrim.id = 'ctScrim';
    scrim.addEventListener('click', shut);
    var p = document.createElement('div');
    p.id = 'ctPanel';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Τετράδιο επαφών');
    var body = items.length === 0
      ? '<div class="ct-e">' + book(56)
        + '<p>Καμία επαφή. Το τετράδιο γεμίζει μόνο μετά από ζεύξη με άλλον και ανταλλαγή αποτυπώματος. Δεν υπάρχει αναζήτηση αγνώστων.</p></div>'
      : items.map(function (c) {
          var name = String(c.nickname || 'Χωρίς όνομα').replace(/[<>&"]/g, '');
          var fp = c.fingerprint ? c.fingerprint.replace(/(.{8})/g, '$1 ').trim() : 'χωρίς αποτύπωμα';
          return '<div class="ct-i"><span class="ct-d" style="background:' + (c.verified === true ? '#2f9e63' : '#1a9aa8') + '"></span>'
            + '<div><b>' + name + '</b><span>' + fp + '</span></div></div>';
        }).join('');
    p.innerHTML = '<div class="ct-h">' + book(28) + '<div><b>Τετράδιο επαφών</b><small>'
      + (items.length === 0 ? 'άδειο' : items.length + ' καταχωρήσεις') + '</small></div>'
      + '<button class="ct-x" type="button" aria-label="Κλείσιμο"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="ct-b">' + body + '</div>';
    document.body.appendChild(scrim);
    document.body.appendChild(p);
    p.querySelector('.ct-x').addEventListener('click', shut);
    requestAnimationFrame(function () { scrim.classList.add('on'); p.classList.add('on'); });
    document.addEventListener('keydown', esc);
  }
  function boot() { fab(); tick(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; tick(); });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  setTimeout(boot, 300);
  setInterval(tick, 600);
})();
