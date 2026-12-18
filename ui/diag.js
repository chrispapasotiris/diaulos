// Διαδοχική κλήση του πυρήνα ώστε να φανεί ποιο βήμα παγιδεύεται και με τι μνήμη.
(function () {
  if (typeof location === 'undefined') return;
  function line(msg) {
    if (typeof window.__diaulosError === 'function') window.__diaulosError(msg);
  }
  setTimeout(async function () {
    var out = [];
    var api;
    try {
      api = await globalThis.__coreReadyProbe();
      out.push('φόρτωση: οκ');
    } catch (e) {
      line('διάγνωση · φόρτωση: ' + (e && e.message ? e.message : String(e)));
      return;
    }
    try {
      var id = JSON.parse(api.core_identity());
      out.push('ταυτότητα: οκ (' + id.vk.length + ')');
    } catch (e) {
      out.push('ταυτότητα: ' + (e && e.message ? e.message : String(e)));
    }
    var salt = '00112233445566778899aabbccddeeff';
    for (var m of [4096, 19456, 65536]) {
      var t0 = performance.now();
      try {
        api.core_argon2_hex('διαγνωστική φράση ελέγχου', salt, m, m === 65536 ? 3 : 2, 1);
        out.push('argon2 ' + m + ': οκ ' + Math.round(performance.now() - t0) + 'ms');
      } catch (e) {
        out.push('argon2 ' + m + ': ' + (e && e.message ? e.message : String(e)));
      }
    }
    globalThis.__diagReport = out;
    console.log('διάγνωση πυρήνα:\n' + out.join('\n'));
    if (out.some(function (x) { return x.indexOf(': οκ') < 0; })) line('διάγνωση · ' + out.join(' | '));
  }, 1400);
})();
