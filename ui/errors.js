// Ορατή αναφορά σφάλματος. Χωρίς αυτό μια αποτυχία φόρτωσης μένει αόρατη.
(function () {
  function show(msg) {
    var bar = document.getElementById('errbar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'errbar';
      bar.setAttribute('style', 'position:fixed;left:0;right:0;top:0;z-index:9999;background:#7f1d1d;color:#fff;font:12px/1.5 ui-monospace,monospace;padding:8px 10px;white-space:pre-wrap');
      document.body.appendChild(bar);
    }
    bar.textContent = String(msg);
  }
  window.__diaulosError = show;
  window.addEventListener('error', function (e) {
    show(e.message + ' @ ' + (e.filename || '') + ':' + (e.lineno || 0));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    show('απόρριψη: ' + (r && r.message ? r.message : String(r)));
  });
})();
