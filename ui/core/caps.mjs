// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Fail-closed: ό,τι δεν έχει ελεγχθεί είναι μη υποστηριζόμενο, με ρητή αιτία.

const RULES = [
  { key: 'bleRelay', label: 'Αναμεταδότης BLE', needs: ['bleAdvertising'] },
  { key: 'wifiAware', label: 'Wi-Fi Aware', needs: ['wifiAware'] },
  { key: 'wifiDirect', label: 'Wi-Fi Direct', needs: ['wifiDirect'] },
  { key: 'wifiRtt', label: 'Έλεγχος απόστασης Wi-Fi RTT', needs: ['wifiRtt'] },
  { key: 'nfcPair', label: 'Ζεύξη με NFC', needs: ['nfc', 'hce'] },
  { key: 'hwIdentity', label: 'Κλειδί δεμένο σε hardware', needs: ['strongBox', 'verifiedBoot'] },
  { key: 'hwThrottle', label: 'Κλιμάκωση προσπαθειών από hardware', needs: ['tee'] },
  { key: 'screenBlock', label: 'Μπλοκάρισμα στιγμιότυπων', needs: ['flagSecure', 'verifiedBoot'] },
  { key: 'captureDetect', label: 'Ανίχνευση καταγραφής οθόνης', needs: ['api34'] },
  { key: 'osNetworkGate', label: 'Διακοπή δικτύου από το OS', needs: ['osNetworkToggle'] },
  { key: 'fcmPush', label: 'Push μέσω FCM', needs: ['fcm'] },
  { key: 'directBoot', label: 'Λήψη πριν το ξεκλείδωμα', needs: ['directBoot'] },
  { key: 'biometric', label: 'Βιομετρικό ως δεύτερη πόρτα', needs: ['biometric'] }
];

export function resolveCapabilities(probe = {}) {
  return RULES.map((rule) => {
    const missing = rule.needs.filter((k) => probe[k] !== true);
    const unknown = missing.filter((k) => probe[k] === undefined);
    const supported = missing.length === 0;
    let reason = 'υποστηρίζεται';
    if (!supported) {
      reason = unknown.length > 0
        ? `άγνωστο: ${unknown.join(', ')}`
        : `απουσία: ${missing.join(', ')}`;
    }
    return { key: rule.key, label: rule.label, supported, reason };
  });
}

export function unsupportedLabels(probe = {}) {
  return resolveCapabilities(probe).filter((c) => !c.supported).map((c) => c.label);
}

export function allKeys() {
  return RULES.map((r) => r.key);
}
