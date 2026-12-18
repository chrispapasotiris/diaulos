// Το κλειδί δεν απαιτείται για να ανοίξει η εφαρμογή. Ζητείται μόνο όταν χρειάζεται.
(function () {
  function pill() {
    var top = document.getElementById('topbar');
    if (!top || document.getElementById('keyPill')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'keyPill';
    b.textContent = 'Κλειδί';
    b.setAttribute('style', [
      'margin-left:8px', 'padding:6px 12px', 'border-radius:999px',
      'border:1px solid var(--accent,#12808c)', 'background:transparent',
      'color:var(--accent,#12808c)', 'font:600 12px/1 system-ui,sans-serif',
      'cursor:pointer', 'white-space:nowrap'
    ].join(';'));
    b.addEventListener('click', function () {
      if (typeof globalThis.__diaulosPhrase !== 'function') return;
      Promise.resolve(globalThis.__diaulosPhrase()).then(function (ok) {
        if (ok) { b.textContent = 'Ξεκλειδωμένο'; b.style.color = '#e0a458'; b.style.borderColor = '#e0a458'; }
      });
    });
    top.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pill);
  else pill();
  setTimeout(pill, 300);
})();
