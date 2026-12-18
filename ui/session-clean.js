// Καθαρίζει τα δεδομένα συνομιλίας στο κλείσιμο, κρατάει μόνο το vault.
(function () {
  function clean() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k !== 'diaulos.vault.v1') keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) { void e; }
    try { sessionStorage.clear(); } catch (e) { void e; }
  }
  
  window.addEventListener('beforeunload', clean);
  window.addEventListener('pagehide', clean);
  
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
    }).catch(function () {});
  }
  
  if ('caches' in window) {
    caches.keys().then(function (names) {
      names.forEach(function (name) { caches.delete(name); });
    }).catch(function () {});
  }
})();
