// Μπάρες ισχύος και πραγματικές οδηγίες. Το κόκκινο δεν αφήνει να προχωρήσεις.
(function () {
  var COMMON = ['password', 'passw0rd', '123456', '12345678', 'qwerty', 'abc123', 'letmein', 'admin', 'welcome',
    'κωδικος', 'κωδικός', 'συνθηματικο', 'συνθηματικό', 'δοκιμη', 'δοκιμή', '1234', '0000', 'iloveyou'];
  var css = document.createElement('style');
  css.textContent = [
    '#swWrap{margin:10px 2px 0;font:400 11.5px/1.55 system-ui,sans-serif;color:rgba(125,145,155,.95)}',
    '#swBars{display:flex;gap:5px;margin-bottom:8px}',
    '#swBars i{flex:1;height:6px;border-radius:3px;background:transparent;border:1px solid rgba(125,145,155,.45);',
    '  transition:background .2s ease,border-color .2s ease}',
    '#swBars i.sw-r{background:#d9483f;border-color:#d9483f}',
    '#swBars i.sw-y{background:#e0a458;border-color:#e0a458}',
    '#swBars i.sw-g{background:#2f9e63;border-color:#2f9e63}',
    '#swTop{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}',
    '#swLab{font:650 12px/1 system-ui,sans-serif}',
    '#swBits{margin-left:auto;font:600 10.5px/1 ui-monospace,monospace;color:rgba(125,145,155,.9)}',
    '#swTips{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:4px}',
    '#swTips li{position:relative;padding-left:13px}',
    '#swTips li::before{content:"";position:absolute;left:2px;top:7px;width:4px;height:4px;border-radius:50%;background:#12808c}',
    '#swTips b{color:#12808c;font-weight:650}',
    '#swSrc{margin-top:8px;font:400 10px/1.4 ui-monospace,monospace;color:rgba(125,145,155,.75)}'
  ].join('');
  document.head.appendChild(css);

  function pool(s) {
    var n = 0;
    if (/[a-z]/.test(s)) n += 26;
    if (/[A-Z]/.test(s)) n += 26;
    if (/[0-9]/.test(s)) n += 10;
    if (/[α-ωάέήίόύώϊϋΐΰ]/.test(s)) n += 25;
    if (/[Α-ΩΆΈΉΊΌΎΏ]/.test(s)) n += 25;
    if (/[^A-Za-z0-9α-ωΑ-Ω\s]/.test(s)) n += 30;
    if (/\s/.test(s)) n += 1;
    return Math.max(n, 2);
  }
  function estimate(s) {
    if (s.length === 0) return { bits: 0, tier: 0 };
    var low = s.toLowerCase();
    for (var i = 0; i < COMMON.length; i += 1) if (low.indexOf(COMMON[i]) >= 0) return { bits: 8, tier: 0 };
    if (/^(.)\1+$/.test(s)) return { bits: 6, tier: 0 };
    if (/^(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf)/.test(low)) return { bits: 10, tier: 0 };
    var words = s.trim().split(/\s+/).filter(function (w) { return w.length >= 3; });
    var dice = words.length >= 3 ? words.length * 12.9 : 0;
    var raw = s.length * Math.log2(pool(s));
    var uniq = new Set(s).size / s.length;
    var penalty = uniq < 0.5 ? 0.55 : (uniq < 0.72 ? 0.78 : 1);
    var wordsPenalty = words.length >= 2 ? 0.62 : 1;
    var bits = Math.round(Math.min(Math.max(dice, raw * penalty * wordsPenalty), 220));
    return { bits: bits, tier: bits < 45 ? 0 : (bits < 75 ? 1 : 2) };
  }

  var wrap = null;
  function build() {
    var field = document.getElementById('modalField');
    if (!field || document.getElementById('swWrap')) return;
    wrap = document.createElement('div');
    wrap.id = 'swWrap';
    wrap.innerHTML = '<div id="swBars"><i></i><i></i><i></i></div>'
      + '<div id="swTop"><span id="swLab">κενή</span><span id="swBits">0 bit</span></div>'
      + '<ul id="swTips">'
      + '<li><b>Τρεις τυχαίες λέξεις</b> νικούν ένα σύνθετο μικρό συνθηματικό.</li>'
      + '<li><b>Έξι λέξεις diceware</b> δίνουν περίπου 77 bit πραγματικής εντροπίας.</li>'
      + '<li><b>Μήκος πάνω από κανόνες σύνθεσης</b> και χωρίς υποχρεωτική λήξη.</li>'
      + '<li><b>Κενά και όλοι οι εκτυπώσιμοι χαρακτήρες επιτρέπονται</b> — μην τους κόβεις.</li>'
      + '<li><b>Μοναδική φράση ανά εφαρμογή</b>· η επανάχρηση είναι το συχνότερο σφάλμα.</li>'
      + '</ul>'
      + '<div id="swSrc">NCSC UK · EFF Diceware · NIST SP 800-63B · RFC 9106 Argon2id</div>';
    field.parentNode.insertBefore(wrap, field.nextSibling);
  }
  function paint() {
    var modal = document.getElementById('modal');
    var input = document.getElementById('modalInput');
    var ok = document.getElementById('modalOk');
    var title = document.getElementById('modalTitle');
    if (!modal || !input || !ok || !title) return;
    var isPhrase = modal.hidden === false && /φράση/i.test(title.textContent || '');
    if (!isPhrase) {
      if (wrap) wrap.style.display = 'none';
      ok.disabled = false;
      ok.style.opacity = '';
      ok.style.cursor = '';
      ok.title = '';
      return;
    }
    build();
    if (wrap) wrap.style.display = '';
    var r = estimate(input.value);
    var bars = document.querySelectorAll('#swBars i');
    var cls = ['sw-r', 'sw-y', 'sw-g'][r.tier];
    for (var i = 0; i < bars.length; i += 1) {
      bars[i].className = (input.value.length > 0 && i <= r.tier) ? cls : '';
    }
    var lab = document.getElementById('swLab');
    var bits = document.getElementById('swBits');
    if (lab) {
      lab.textContent = input.value.length === 0 ? 'κενή' : ['αδύναμη', 'μέτρια', 'ισχυρή'][r.tier];
      lab.style.color = ['#d9483f', '#c98a3c', '#2f9e63'][r.tier];
    }
    if (bits) bits.textContent = '≈ ' + r.bits + ' bit · εκτίμηση';
    var weak = r.tier === 0 || input.value.length < 12;
    ok.disabled = weak;
    ok.style.opacity = weak ? '.42' : '';
    ok.style.cursor = weak ? 'not-allowed' : '';
    ok.title = weak ? 'Η φράση είναι αδύναμη ή κάτω από 12 χαρακτήρες' : '';
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'modalInput') paint(); });
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; paint(); });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'type'] });
  paint();
})();
