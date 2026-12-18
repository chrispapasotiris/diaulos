(function () {
  var EYE = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 12S5.6 5.6 12 5.6 22.2 12 22.2 12 18.4 18.4 12 18.4 1.8 12 1.8 12z"/><circle cx="12" cy="12" r="2.9"/></svg>';
  var SHUT = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 12S5.6 5.6 12 5.6 22.2 12 22.2 12 18.4 18.4 12 18.4 1.8 12 1.8 12z"/><circle cx="12" cy="12" r="2.9"/><path d="M3.5 20.5 20.5 3.5"/></svg>';
  var field = document.getElementById('modalField');
  var input = document.getElementById('modalInput');
  if (!field || !input) return;
  field.style.position = 'relative';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'modalPeek';
  btn.setAttribute('style', 'position:absolute;height:30px;width:30px;display:none;align-items:center;justify-content:center;background:transparent;border:0;border-radius:8px;color:inherit;opacity:.6;cursor:pointer;padding:0;line-height:0;z-index:4');
  btn.innerHTML = EYE;
  field.appendChild(btn);
  btn.addEventListener('mouseenter', function () { btn.style.opacity = '1'; });
  btn.addEventListener('mouseleave', function () { btn.style.opacity = '.6'; });
  function place() {
    var modal = document.getElementById('modal');
    var open = modal && modal.hidden === false;
    var secret = input.type === 'password' || btn.dataset.on === '1';
    btn.style.display = open && secret ? 'flex' : 'none';
    input.style.paddingRight = secret ? '46px' : '';
    if (!open || !secret) return;
    var fr = field.getBoundingClientRect();
    var ir = input.getBoundingClientRect();
    if (ir.width < 40 || ir.height < 10) return;
    btn.style.left = Math.round(ir.right - fr.left - 38) + 'px';
    btn.style.top = Math.round(ir.top - fr.top + (ir.height - 30) / 2) + 'px';
  }
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    var on = btn.dataset.on === '1';
    btn.dataset.on = on ? '0' : '1';
    input.type = on ? 'password' : 'text';
    btn.innerHTML = on ? EYE : SHUT;
    place();
    input.focus();
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(place).observe(input);
  window.addEventListener('resize', place);
  var modal = document.getElementById('modal');
  if (modal) new MutationObserver(function () {
    var n = 0;
    (function loop() { place(); n += 1; if (n < 30) requestAnimationFrame(loop); })();
  }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(place).observe(input, { attributes: true, attributeFilter: ['type'] });
  place();
})();
