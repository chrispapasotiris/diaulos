// Πραγματική ανίχνευση στο περιβάλλον εκτέλεσης. Ό,τι δεν υπάρχει δηλώνεται false,
// όχι undefined, ώστε η οθόνη δυνατοτήτων να ξεχωρίζει απουσία από άγνωστο.
// Οι εγγενείς δυνατότητες Android γεμίζουν εδώ όταν μπει το κέλυφος της συσκευής.

export function collectProbes() {
  const nav = typeof navigator === 'undefined' ? {} : navigator;
  const win = typeof window === 'undefined' ? {} : window;
  let store = false;
  try {
    const k = '__diaulos_probe__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    store = true;
  } catch {
    store = false;
  }
  let canvas = false;
  try {
    const c = document.createElement('canvas');
    canvas = typeof c.getContext === 'function' && c.getContext('2d') !== null;
  } catch {
    canvas = false;
  }
  return {
    bleAdvertising: false,
    wifiAware: false,
    wifiDirect: false,
    wifiRtt: false,
    nfc: 'NDEFReader' in win,
    hce: false,
    strongBox: false,
    verifiedBoot: false,
    tee: false,
    flagSecure: false,
    api34: false,
    osNetworkToggle: false,
    fcm: false,
    directBoot: false,
    biometric: false,
    localStorage: store,
    blobDownload: typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function',
    fileReader: typeof FileReader === 'function',
    canvas,
    subtleCrypto: typeof crypto !== 'undefined' && typeof crypto.subtle !== 'undefined',
    vibrate: typeof nav.vibrate === 'function'
  };
}
