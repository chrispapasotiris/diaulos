/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */
(function () {
'use strict';
/* --- core/preview.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Η συνάρτηση δεν δέχεται κείμενο μηνύματος. Δεν μπορεί να διαρρεύσει ό,τι δεν λαμβάνει.
// Το μήκος είναι σταθερό και δεν εξαρτάται από το πραγματικό μήνυμα.

const ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω0123456789';
const PREVIEW_LEN = 24;

function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function hiddenPreview(chatId) {
  const id = String(chatId ?? '');
  let h = fnv1a(id) || 0x9e3779b9;
  let out = '';
  for (let i = 0; i < PREVIEW_LEN; i += 1) {
    h = Math.imul(h ^ (h >>> 15), 0x2545f491) >>> 0;
    out += ALPHABET[h % ALPHABET.length];
  }
  return out;
}

function hiddenPreviewList(chatIds) {
  return chatIds.map((id) => ({ id, preview: hiddenPreview(id) }));
}

/* --- core/caps.mjs --- */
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
  { key: 'biometric', label: 'Βιομετρικό ως δεύτερη πόρτα', needs: ['biometric'] },
  { key: 'localStore', label: 'Τοπική αποθήκευση προβολής', needs: ['localStore'] },
  { key: 'fileExport', label: 'Εξαγωγή και εισαγωγή αρχείου', needs: ['blobDownload'] },
  { key: 'photoPick', label: 'Φωτογραφία προφίλ και επαφής', needs: ['fileReader', 'canvas'] },
  { key: 'backupCrypto', label: 'Κρυπτογράφηση αντιγράφου περιηγητή', needs: ['subtleCrypto'] },
  { key: 'haptics', label: 'Δόνηση στο παρατεταμένο πάτημα', needs: ['vibrate'] }
];

function resolveCapabilities(probe = {}) {
  return RULES.map((rule) => {
    const missing = rule.needs.filter((k) => probe[k] !== true);
    const unknown = missing.filter((k) => probe[k] === undefined);
    const supported = missing.length === 0;
    let reason = 'υποστηρίζεται';
    if (supported === false) {
      reason = unknown.length > 0
        ? 'άγνωστο: ' + unknown.join(', ')
        : 'απουσία: ' + missing.join(', ');
    }
    return { key: rule.key, label: rule.label, supported, reason };
  });
}

function unsupportedLabels(probe = {}) {
  return resolveCapabilities(probe).filter((c) => c.supported === false).map((c) => c.label);
}

function allKeys() {
  return RULES.map((r) => r.key);
}

/* --- core/initials.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ενιαίο όνομα -> ένα γράμμα. Ονοματεπώνυμο -> πρώτο γράμμα πρώτου και τελευταίου λέξης.
// Οι τόνοι αφαιρούνται ώστε το εικονίδιο να δείχνει καθαρό κεφαλαίο.

const TONED = 'άέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ';
const PLAIN = 'αεηιουωιυιυΑΕΗΙΟΥΩΙΥ';

function stripAccents(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const i = TONED.indexOf(ch);
    out += i >= 0 ? PLAIN[i] : ch;
  }
  return out;
}

function initials(name) {
  const clean = stripAccents(name).trim().replace(/\s+/g, ' ');
  if (clean.length === 0) return '?';
  const words = clean.split(' ').filter(Boolean);
  const first = words[0][0];
  if (words.length === 1) return first.toLocaleUpperCase('el-GR');
  const last = words[words.length - 1][0];
  return (first + last).toLocaleUpperCase('el-GR');
}

/* --- core/chats.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Καρφιτσωμένα πρώτα, μετά κατά πρόσφατη δραστηριότητα. Καμία μετάλλαξη εισόδου.

function orderChats(chats, pinned) {
  const set = new Set(pinned);
  return [...chats].sort((a, b) => {
    const pa = set.has(a.id) ? 1 : 0;
    const pb = set.has(b.id) ? 1 : 0;
    if (pa !== pb) return pb - pa;
    if (b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
    return a.name.localeCompare(b.name, 'el');
  });
}

function lastMessage(messages, chatId) {
  let best = null;
  for (const m of messages) {
    if (m.chatId !== chatId) continue;
    if (best === null || m.at > best.at) best = m;
  }
  return best;
}

function timeLabel(at, now) {
  const diff = Math.max(0, now - at);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'τώρα';
  if (min < 60) return `${min}λ`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}ω`;
  const d = new Date(at);
  const n = new Date(now);
  const startOfToday = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  if (at >= startOfToday - 86400000) return 'χθες';
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function clockLabel(at) {
  const d = new Date(at);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/* --- core/seed.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ένα τοπικό σημειωματάριο, άδειο. Καμία συνομιλία και κανένα έτοιμο κείμενο.

function seedChats(now) {
  return [
    { id: 'notes', name: 'notes', role: 'σημειωματάριο', notebook: true, lastAt: now }
  ];
}

function seedMessages() {
  return [];
}

/* --- core/settings.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
const FEATURES = [
  { id: 'hidePreview', label: 'Απόκρυψη προεπισκόπησης', desc: 'Στη λίστα μπαίνει τυχαίο κείμενο σταθερού μήκους με θόλωμα. Το πραγματικό κείμενο δεν μπαίνει στη σελίδα.', def: false, group: 'privacy' },
  { id: 'hideNames', label: 'Απόκρυψη ονομάτων', desc: 'Αντί για όνομα φαίνεται το αποτύπωμα της συνομιλίας.', def: false, group: 'privacy' },
  { id: 'warnUnverified', label: 'Προειδοποίηση μη επαληθευμένων', desc: 'Ρητή ένδειξη μέσα στη συνομιλία όταν δεν έχει γίνει σύγκριση αποτυπώματος εκτός καναλιού.', def: true, group: 'privacy' },
  { id: 'alarmArmed', label: 'Συναγερμός κλοπής', desc: 'Περιστρεφόμενο αναγνωριστικό ανά εποχή. Το κλειδί επιβιώνει του σβησίματος και δεν ανοίγει δεδομένα.', def: false, group: 'safety' },
  { id: 'eraseArmed', label: 'Σβήσιμο μετά από αποτυχίες', desc: 'Μετά την κλιμάκωση των τριών ωρών καταστρέφεται το κλειδί της βάσης. Μη αναστρέψιμο χωρίς αντίγραφο.', def: false, group: 'safety' },
  { id: 'relayEnabled', label: 'Ουρά αναμετάδοσης', desc: 'Κρατά εξερχόμενα πλαίσια με χρόνο ζωής και όρια. Τοπική προσομοίωση, κανένα δίκτυο.', def: false, group: 'network' },
  { id: 'notesEnabled', label: 'Σημειωματάριο', desc: 'Τοπικό σημειωματάριο στη λίστα, άδειο από προεπιλογή. Αν το κλείσεις, αφαιρείται μαζί με τα κείμενά του και μπορείς να αναιρέσεις αμέσως.', def: true, group: 'look' },
  { id: 'compactList', label: 'Πυκνή λίστα', desc: 'Μικρότερα εικονίδια και λιγότερος κάθετος χώρος ανά συνομιλία.', def: false, group: 'look' }
];

const GROUPS = [
  { id: 'privacy', label: 'Απόκρυψη' },
  { id: 'safety', label: 'Ασφάλεια' },
  { id: 'network', label: 'Δίκτυο' },
  { id: 'look', label: 'Εμφάνιση λίστας' }
];

function featureDefaults() {
  const out = {};
  for (const f of FEATURES) out[f.id] = f.def;
  return out;
}

function sanitizeFeatures(raw) {
  const base = featureDefaults();
  if (raw === null || typeof raw !== 'object') return base;
  for (const f of FEATURES) {
    if (typeof raw[f.id] === 'boolean') base[f.id] = raw[f.id];
  }
  return base;
}

function byGroup(id) {
  return FEATURES.filter((f) => f.group === id);
}

/* --- core/conversation.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Εμφάνιση ανά συνομιλία: φόντο, παλέτα, χρώματα, στρογγύλεμα, μέγεθος, πυκνότητα.

const BACKGROUNDS = [
  { id: 'plain', label: 'Ενιαίο' },
  { id: 'carbon', label: 'Κάρβουνο' },
  { id: 'petrol', label: 'Πετρόλ' },
  { id: 'amber', label: 'Κεχριμπάρι' },
  { id: 'grid', label: 'Πλέγμα' },
  { id: 'paper', label: 'Χαρτί' }
];

const PALETTES = [
  {
    id: 'base', label: 'Βασική', finish: 'flat', pick: { in: '', out: '' },
    colors: [
      { hex: '#12808c', name: 'Πετρόλ' }, { hex: '#2ba3b0', name: 'Ρηχό' },
      { hex: '#e0a458', name: 'Κεχριμπάρι' }, { hex: '#4fbf8b', name: 'Πράσινο' },
      { hex: '#e2705f', name: 'Κοράλι' }, { hex: '#55646c', name: 'Σχιστόλιθος' },
      { hex: '#2b3238', name: 'Κάρβουνο' }, { hex: '#f2f6f7', name: 'Χιόνι' }
    ]
  },
  {
    id: 'metal', label: 'Μεταλλική', finish: 'metal', pick: { in: '#3a4149', out: '#d4af37' },
    colors: [
      { hex: '#d4af37', name: 'Χρυσός' }, { hex: '#e5e4e2', name: 'Πλατίνα' },
      { hex: '#c9ced6', name: 'Ασήμι' }, { hex: '#b87333', name: 'Χαλκός' },
      { hex: '#8c6a3f', name: 'Μπρούντζος' }, { hex: '#9aa4ad', name: 'Τιτάνιο' },
      { hex: '#6f7d8c', name: 'Ατσάλι' }, { hex: '#3a4149', name: 'Γραφίτης' }
    ]
  },
  {
    id: 'neon', label: 'Φωσφορίζουσα', finish: 'neon', pick: { in: '#00e5ff', out: '#ccff00' },
    colors: [
      { hex: '#ccff00', name: 'Λάιμ' }, { hex: '#39ff14', name: 'Νέον πράσινο' },
      { hex: '#00e5ff', name: 'Κυανό' }, { hex: '#ff2bd6', name: 'Ματζέντα' },
      { hex: '#a855ff', name: 'Βιολετί' }, { hex: '#ff7a00', name: 'Πορτοκαλί' },
      { hex: '#faff00', name: 'Κίτρινο' }, { hex: '#ff4d8d', name: 'Ροζ' }
    ]
  }
];

const SIZES = ['μικρό', 'κανονικό', 'μεγάλο'];
const DENSITIES = ['αραιή', 'κανονική', 'πυκνή'];
const FONT_PX = [13, 14.5, 16.5];
const PADS = ['7px 11px', '9px 13px', '12px 16px'];
const GAPS = [13, 7, 3];

const DEFAULT_APPEARANCE = {
  bg: 'plain', inColor: '', outColor: '', radius: 16, size: 1, density: 1, palette: 'base', finish: 'flat'
};

function paletteById(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

function isHex(v) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
}

function clampInt(v, lo, hi, fallback) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(hi, Math.max(lo, n));
}

function sanitizeAppearance(raw) {
  const a = { ...DEFAULT_APPEARANCE };
  if (raw === null || typeof raw !== 'object') return a;
  if (BACKGROUNDS.some((b) => b.id === raw.bg)) a.bg = raw.bg;
  if (isHex(raw.inColor)) a.inColor = raw.inColor.toLowerCase();
  if (isHex(raw.outColor)) a.outColor = raw.outColor.toLowerCase();
  a.radius = clampInt(raw.radius, 4, 26, DEFAULT_APPEARANCE.radius);
  a.size = clampInt(raw.size, 0, 2, DEFAULT_APPEARANCE.size);
  a.density = clampInt(raw.density, 0, 2, DEFAULT_APPEARANCE.density);
  a.palette = paletteById(raw.palette).id;
  a.finish = paletteById(a.palette).finish;
  return a;
}

function luminance(hex) {
  if (isHex(hex) === false) return 0;
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function readableOn(hex, dark, light) {
  return luminance(hex) > 0.42 ? dark : light;
}

function hexToRgba(hex, alpha) {
  if (isHex(hex) === false) return 'rgba(0,0,0,' + alpha + ')';
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function displayName(chat) {
  const nick = typeof chat.nickname === 'string' ? chat.nickname.trim() : '';
  return nick.length > 0 ? nick : chat.name;
}

function avatarOf(chat) {
  if (typeof chat.photo === 'string' && chat.photo.startsWith('data:image/')) {
    return { kind: 'photo', value: chat.photo };
  }
  return { kind: 'initials', value: displayName(chat) };
}

function sanitizeNickname(v) {
  return String(v ?? '').trim().slice(0, 40);
}

function sanitizeNote(v) {
  return String(v ?? '').trim().slice(0, 240);
}

/* --- core/media.mjs --- */
// Καθαρή πολιτική καθαρισμού metadata. Η αφαίρεση γίνεται στον πυρήνα.
// Εδώ αποφασίζεται μόνο αν ρωτά, αν καθαρίζει πάντα, ή ποτέ.
const MEDIA_MODES = ['ask', 'always', 'never'];
const DEFAULT_MEDIA_MODE = 'ask';
const MAX_ATTACH_BYTES = 32 * 1024 * 1024;

const STRIP_CATEGORIES = [
  'Τοποθεσία GPS',
  'Ημερομηνία λήψης',
  'Κατασκευαστής και μοντέλο',
  'Λογισμικό επεξεργασίας',
  'Σχόλια και IPTC',
  'Προφίλ χρώματος ICC',
  'Χρόνοι δημιουργίας βίντεο'
];

function sanitizeMode(v) {
  return MEDIA_MODES.includes(v) ? v : DEFAULT_MEDIA_MODE;
}

function kindOf(mime) {
  if (typeof mime !== 'string') return 'other';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  return 'other';
}

function needsConfirm(mode, kind) {
  return sanitizeMode(mode) === 'ask' && (kind === 'image' || kind === 'video');
}

function shouldScrub(mode, choice) {
  const m = sanitizeMode(mode);
  if (m === 'always') return true;
  if (m === 'never') return false;
  return choice === true;
}

function sizeOk(bytes) {
  return Number.isFinite(bytes) && bytes > 0 && bytes <= MAX_ATTACH_BYTES;
}

/* --- core/state.mjs --- */
// Καθαρή λογική: επικύρωση κατάστασης με whitelist. Ποτέ Object.assign από
// μη έμπιστη πηγή, γιατί κλειδί __proto__ αλλάζει το πρωτότυπο του στόχου.



const THEMES = ['light', 'dark', 'system'];
const MAX_MESSAGES = 5000;
const MAX_RELAY = 512;
const MAX_PINNED = 64;
const STATE_KEYS = ['theme', 'features', 'profile', 'pinned', 'chats', 'messages', 'alarm', 'relay', 'mediaMode'];

function isObj(v) {
  return v !== null && typeof v === 'object' && Array.isArray(v) === false;
}

function hex64(v) {
  return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
}

function photo(v) {
  return typeof v === 'string' && v.startsWith('data:image/') ? v : '';
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: photo(raw.photo),
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: typeof raw.fingerprint === 'string' && /^[0-9a-f]{32}$/.test(raw.fingerprint) ? raw.fingerprint : '',
    appearance: sanitizeAppearance(raw.appearance)
  };
}

function sanitizeState(raw, base) {
  const p = isObj(raw) ? raw : {};
  const chats = Array.isArray(p.chats)
    ? base.chats.map((b) => {
        const found = p.chats.find((c) => isObj(c) && c.id === b.id);
        return found ? mergeChat(found, { ...b, lastAt: Number(found.lastAt) || b.lastAt }) : b;
      })
    : base.chats;
  const messages = Array.isArray(p.messages)
    ? p.messages
        .filter((m) => isObj(m) && typeof m.id === 'string' && typeof m.chatId === 'string'
          && typeof m.text === 'string' && (m.dir === 'in' || m.dir === 'out') && Number.isFinite(m.at))
        .slice(-MAX_MESSAGES)
        .map((m) => ({ id: m.id.slice(0, 64), chatId: m.chatId.slice(0, 64), dir: m.dir, at: m.at, text: m.text.slice(0, 4000) }))
    : [];
  const relay = Array.isArray(p.relay)
    ? p.relay.filter((r) => isObj(r) && typeof r.id === 'string' && typeof r.chatId === 'string' && Number.isFinite(r.at))
        .slice(-MAX_RELAY).map((r) => ({ id: r.id.slice(0, 64), chatId: r.chatId.slice(0, 64), at: r.at }))
    : [];
  const pinned = Array.isArray(p.pinned)
    ? p.pinned.filter((x) => typeof x === 'string').slice(0, MAX_PINNED)
    : [];
  return {
    theme: THEMES.includes(p.theme) ? p.theme : base.theme,
    mediaMode: sanitizeMode(p.mediaMode || DEFAULT_MEDIA_MODE),
    features: sanitizeFeatures(p.features),
    profile: { name: sanitizeNickname(isObj(p.profile) ? p.profile.name : '') || 'Εγώ', photo: photo(isObj(p.profile) ? p.profile.photo : '') },
    pinned,
    chats,
    messages,
    alarm: {
      key: isObj(p.alarm) && hex64(p.alarm.key) ? p.alarm.key : base.alarm.key,
      epoch: isObj(p.alarm) && Number.isInteger(p.alarm.epoch) && p.alarm.epoch > 0 ? p.alarm.epoch : 1
    },
    relay
  };
}

/* --- core/verify.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Σύγκριση αποτυπώματος εκτός καναλιού. Ο χρήστης το διαβάζει δυνατά ή το σκανάρει.

function normalizeFingerprint(s) {
  return String(s ?? '').toLowerCase().replace(/[^0-9a-f]/g, '');
}

function matches(expected, entered) {
  const a = normalizeFingerprint(expected);
  const b = normalizeFingerprint(entered);
  if (a.length === 0 || b.length === 0) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function groups(fp) {
  const n = normalizeFingerprint(fp);
  const out = [];
  for (let i = 0; i < n.length; i += 8) out.push(n.slice(i, i + 8));
  return out;
}

function shortLabel(fp) {
  const n = normalizeFingerprint(fp);
  return n.length >= 8 ? `${n.slice(0, 4)} ${n.slice(4, 8)}` : '—';
}

/* --- probes.mjs --- */
// Πραγματική ανίχνευση στο περιβάλλον εκτέλεσης. Ό,τι δεν υπάρχει δηλώνεται false,
// όχι undefined, ώστε η οθόνη δυνατοτήτων να ξεχωρίζει απουσία από άγνωστο.
// Οι εγγενείς δυνατότητες Android γεμίζουν εδώ όταν μπει το κέλυφος της συσκευής.

function collectProbes() {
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

/* --- δεσμεύσεις ψευδωνύμων --- */
const fpGroups = groups;

/* --- app.mjs --- */
// Κέλυφος διεπαφής. Η καθαρή λογική ζει στο ui/core.











const KEY = 'diaulos.ui.v3';
const HOLD_MS = 420;
const MOVE_TOL = 10;
const EPOCH_MS = 30000;
const RELAY_TTL = 600000;
const FINISHES = ['finish-flat', 'finish-metal', 'finish-neon'];

const byId = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const icon = (name, cls) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', cls ? 'ic ' + cls : 'ic');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
};
const now = () => Date.now();
const media = window.matchMedia('(prefers-color-scheme: dark)');
const probes = collectProbes();
function isNotebook() {
  const c = currentChat();
  return c !== null && c.notebook === true;
}

function visibleChats() {
  return state.chats.filter((c) => c.notebook !== true || state.features.notesEnabled);
}

function applyNotes(on) {
  const mine = state.chats.filter((c) => c.notebook === true);
  if (on && mine.length === 0) {
    state.chats.push(blankChat(seedChats(now())[0]));
    showToast('Το σημειωματάριο επέστρεψε');
    return;
  }
  if (on === false && mine.length > 0) {
    const ids = mine.map((c) => c.id);
    const gone = state.messages.filter((m) => ids.includes(m.chatId));
    const pins = state.pinned.filter((x) => ids.includes(x));
    state.chats = state.chats.filter((c) => ids.includes(c.id) === false);
    state.messages = state.messages.filter((m) => ids.includes(m.chatId) === false);
    state.pinned = state.pinned.filter((x) => ids.includes(x) === false);
    if (openChatId !== null && ids.includes(openChatId)) openChatId = null;
    showToast('Το σημειωματάριο αφαιρέθηκε', () => {
      state.chats = state.chats.concat(mine);
      state.messages = state.messages.concat(gone);
      state.pinned = state.pinned.concat(pins);
      state.features.notesEnabled = true;
      save();
      renderFeatures();
      syncAccordions();
      render();
    });
  }
}

function hexOf(bytes) {
  let s = '';
  for (const b of bytes) s += b.toString(16).padStart(2, '0');
  return s;
}


function randomHex(n) {
  const c = typeof crypto !== 'undefined' ? crypto : null;
  if (c === null || typeof c.getRandomValues !== 'function') {
    throw new Error('Δεν υπάρχει ασφαλής γεννήτρια τυχαιότητας· η λειτουργία ακυρώνεται.');
  }
  const a = new Uint8Array(n);
  c.getRandomValues(a);
  return hexOf(a);
}

function blankChat(c) {
  return { ...c, nickname: '', photo: '', note: '', verified: false, fingerprint: c.fingerprint || '', appearance: { ...DEFAULT_APPEARANCE } };
}

function defaults() {
  const t = now();
  return {
    theme: 'system', features: sanitizeFeatures(null), profile: { name: 'Εγώ', photo: '' },
    pinned: [], chats: seedChats(t).map(blankChat), messages: [], mediaMode: 'ask',
    alarm: { key: randomHex(32), epoch: 1 }, relay: []
  };
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: typeof raw.photo === 'string' && raw.photo.startsWith('data:image/') ? raw.photo : '',
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: typeof raw.fingerprint === 'string' ? raw.fingerprint : '',
    appearance: sanitizeAppearance(raw.appearance)
  };
}

const state = defaults();

function applyInto(target, clean) {
  for (const k of STATE_KEYS) target[k] = clean[k];
}

const VKEY = 'diaulos.vault.v1';
const IDLE_MS = 300000;
let vaultKey = null;
let vaultSalt = null;
let vaultLast = 0;

function vaultHas() {
  try { return localStorage.getItem(VKEY) !== null; } catch { return false; }
}
function vaultOpen() { return vaultKey !== null; }
function vaultTouch() { if (vaultKey) vaultLast = now(); }
function vaultLock() { vaultKey = null; }
function vaultTick() {
  if (vaultKey && now() - vaultLast >= IDLE_MS) { vaultLock(); return true; }
  return false;
}
async function vaultWrite(obj) {
  if (vaultKey === null) return;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vaultKey, new TextEncoder().encode(JSON.stringify(obj)));
  localStorage.setItem(VKEY, JSON.stringify({ v: 1, kdf: 'pbkdf2-sha256-600000', salt: hexOf(vaultSalt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) }));
}
async function vaultCreate(pass) {
  vaultSalt = crypto.getRandomValues(new Uint8Array(16));
  vaultKey = await deriveKey(pass, vaultSalt);
  vaultLast = now();
  await vaultWrite({});
  return {};
}
async function vaultUnlock(pass) {
  const doc = JSON.parse(localStorage.getItem(VKEY));
  if (doc.v !== 1) throw new Error('άγνωστη μορφή');
  const salt = unhex(doc.salt);
  const key = await deriveKey(pass, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
  vaultSalt = salt;
  vaultKey = key;
  vaultLast = now();
  return JSON.parse(new TextDecoder().decode(pt));
}
function vaultWipe() {
  try { localStorage.removeItem(VKEY); } catch { keepGoing(); }
  vaultKey = null;
}

async function ensureVault() {
  if (probes.subtleCrypto === false || probes.localStorage === false) {
    showToast('Χωρίς κρυπτογράφηση ή αποθήκευση δεν αποθηκεύεται περιεχόμενο');
    return;
  }
  for (;;) {
    const exists = vaultHas();
    const res = await ask({
      title: exists ? 'Ξεκλείδωμα' : 'Νέα φράση πρόσβασης',
      text: exists
        ? 'Το περιεχόμενο είναι κρυπτογραφημένο στη συσκευή. Δώσε τη φράση.'
        : 'Ό,τι γράφεις κρυπτογραφείται με αυτή τη φράση. Χωρίς αυτή δεν ανακτάται. Τουλάχιστον 12 χαρακτήρες.',
      input: { label: 'Φράση πρόσβασης', secret: true },
      ok: exists ? 'Ξεκλείδωμα' : 'Δημιουργία'
    });
    if (res === null) { showToast('Κλειδωμένο. Δεν ανοίγει περιεχόμενο.'); continue; }
    if (exists === false && res.length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); continue; }
    try {
      const stored = exists ? await vaultUnlock(res) : await vaultCreate(res);
      applyInto(state, sanitizeState(stored, defaults()));
      return;
    } catch {
      showToast('Λάθος φράση');
    }
  }
}
let tab = 'chats';
let openChatId = null;
let openSection = null;
let menuChatId = null;
let toastTimer = 0;
let undoFn = null;
let photoTarget = null;
let modalResolve = null;

function save() {
  if (vaultOpen() === false) return;
  vaultWrite(state).catch(() => keepGoing());
}
function keepGoing() { /* συνεχίζει χωρίς αποθήκευση */ }
function chatById(id) { return state.chats.find((c) => c.id === id) || null; }
function currentChat() { return openChatId === null ? null : chatById(openChatId); }

function effectiveTheme() {
  return state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme;
}

function applyTheme() {
  const t = effectiveTheme();
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#191d21' : '#f3f5f6');
  for (const b of byId('themeSeg').querySelectorAll('.seg-btn')) {
    const on = b.dataset.themeValue === state.theme;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
  byId('themeHint').textContent = state.theme === 'system'
    ? 'Ακολουθεί το σύστημα. Τώρα εφαρμόζεται ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.'
    : 'Κλειδωμένο σε ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.';
}
media.addEventListener('change', () => { if (state.theme === 'system') { applyTheme(); syncChatDrawer(); } });

function paintAvatar(node, source, name) {
  node.replaceChildren();
  if (source && source.startsWith('data:image/')) {
    const img = document.createElement('img');
    img.src = source;
    img.alt = '';
    node.append(img);
  } else {
    node.textContent = initials(name);
  }
}

function paintChatAvatar(node, chat, masked) {
  node.replaceChildren();
  if (chat.notebook === true) {
    node.classList.add('glyph');
    node.append(icon('i-note'));
    return;
  }
  node.classList.remove('glyph');
  const a = avatarOf(chat);
  paintAvatar(node, a.kind === 'photo' ? a.value : '', masked ? '?' : a.value);
}

function paintAvatarSlot(avatarId, addId, trashId, photo) {
  const node = byId(avatarId);
  node.replaceChildren();
  const has = typeof photo === 'string' && photo.startsWith('data:image/');
  node.classList.toggle('empty', has === false);
  if (has) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = '';
    node.append(img);
  }
  byId(addId).hidden = has;
  byId(trashId).hidden = has === false;
}

function renderHeader() {
  const bar = byId('topbar');
  bar.replaceChildren();
  const chat = currentChat();
  if (chat) {
    const back = el('button', 'iconbtn');
    back.type = 'button';
    back.dataset.act = 'back';
    back.setAttribute('aria-label', 'Πίσω στη λίστα');
    back.append(icon('i-back'));
    const wrap = el('div', 'thread-head');
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, false);
    wrap.append(av);
    const title = el('div', 'thread-title');
    title.append(el('strong', null, displayName(chat)));
    title.append(el('small', null, chat.verified ? 'επαληθευμένη ταυτότητα' : chat.role));
    wrap.append(title);
    bar.append(back, wrap, el('div', 'spacer'));
  } else {
    bar.append(el('h1', 'brand', 'Δίαυλος'), el('div', 'spacer'));
  }
  const menu = el('button', 'iconbtn');
  menu.type = 'button';
  menu.dataset.act = 'menu';
  menu.setAttribute('aria-label', chat ? 'Ρυθμίσεις αυτής της συνομιλίας' : 'Ρυθμίσεις εφαρμογής');
  menu.append(icon('i-menu'));
  bar.append(menu);
}

function renderList() {
  const ul = byId('chatlist');
  ul.replaceChildren();
  ul.classList.toggle('compact', state.features.compactList);
  const t = now();
  const shown = visibleChats();
  if (shown.length === 0) {
    const box = el('li', 'listempty');
    box.append(icon('i-chat'));
    box.append(el('strong', null, 'Καμία συνομιλία'));
    box.append(el('span', null, 'Ενεργοποίησε το σημειωματάριο από τις ρυθμίσεις για να κρατάς σημειώσεις.'));
    ul.append(box);
  }
  for (const chat of orderChats(shown, state.pinned)) {
    const pinned = state.pinned.includes(chat.id);
    const li = el('li', pinned ? 'chatrow is-pinned' : 'chatrow');
    li.dataset.id = chat.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    const shown = state.features.hideNames ? (chat.fingerprint ? shortLabel(chat.fingerprint) : 'Κρυμμένη επαφή') : displayName(chat);
    li.setAttribute('aria-label', shown + (pinned ? ', καρφιτσωμένη' : ''));
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, state.features.hideNames);
    li.append(av);
    const body = el('div', 'rowbody');
    const top = el('div', 'rowtop');
    top.append(el('span', 'rowname', shown));
    if (chat.verified) top.append(icon('i-shield', 'verifiedmark'));
    if (pinned) top.append(icon('i-pin', 'pinmark'));
    top.append(el('span', 'rowtime', timeLabel(chat.lastAt, t)));
    const last = lastMessage(state.messages, chat.id);
    const prev = el('span', state.features.hidePreview ? 'rowprev masked' : 'rowprev');
    if (state.features.hidePreview) {
      prev.textContent = hiddenPreview(chat.id);
      prev.setAttribute('aria-label', 'Κρυμμένο μήνυμα');
    } else {
      prev.textContent = last ? (last.dir === 'out' ? 'Εσύ: ' : '') + last.text : 'Καμία καταγραφή';
    }
    body.append(top, prev);
    li.append(body);
    ul.append(li);
  }
}

function toHex(v, fallback) {
  if (isHex(v)) return v;
  const m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(v);
  if (!m) return fallback;
  return '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('');
}

function applyAppearance(chat) {
  const cs = getComputedStyle(document.documentElement);
  const a = sanitizeAppearance(chat ? chat.appearance : null);
  const inColor = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  const outColor = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  const inInk = isHex(a.inColor) ? readableOn(a.inColor, '#101619', '#f2f6f7') : cs.getPropertyValue('--text').trim();
  const outInk = isHex(a.outColor) ? readableOn(a.outColor, '#08252a', '#f2f6f7') : cs.getPropertyValue('--accent-ink').trim();
  for (const node of [byId('view-thread'), byId('appearPreview')]) {
    node.style.setProperty('--bubble-in', inColor);
    node.style.setProperty('--bubble-out', outColor);
    node.style.setProperty('--bubble-in-ink', inInk);
    node.style.setProperty('--bubble-out-ink', outInk);
    node.style.setProperty('--bubble-r', a.radius + 'px');
    node.style.setProperty('--bubble-pad', PADS[a.size]);
    node.style.setProperty('--bubble-font', FONT_PX[a.size] + 'px');
    node.style.setProperty('--msg-gap', GAPS[a.density] + 'px');
    node.style.setProperty('--glow-in', hexToRgba(inColor, 0.55));
    node.style.setProperty('--glow-out', hexToRgba(outColor, 0.55));
    node.classList.remove(...FINISHES);
    node.classList.add('finish-' + a.finish);
    node.dataset.bg = a.bg;
  }
  byId('threadScroll').dataset.bg = a.bg;
}

function renderThread() {
  const chat = currentChat();
  if (!chat) return;
  applyAppearance(chat);
  const box = byId('msgs');
  box.replaceChildren();
  const items = state.messages.filter((m) => m.chatId === chat.id).sort((a, b) => a.at - b.at);
  for (const m of items) {
    const b = el('div', m.dir === 'out' ? 'msg out' : 'msg in');
    b.append(document.createTextNode(m.text));
    b.append(el('span', 'meta', m.dir === 'out' ? clockLabel(m.at) + ' · τοπικά' : clockLabel(m.at)));
    box.append(b);
  }
  const warn = state.features.warnUnverified && chat.verified === false;
  byId('threadBanner').hidden = warn === false;
  byId('threadBannerText').textContent = 'Δεν έχει ανταλλαγεί ταυτότητα με αυτή την επαφή. Δεν υπάρχει αποτύπωμα για σύγκριση μέχρι να γίνει η ζεύξη.';
  syncComposer();
  const sc = byId('threadScroll');
  sc.scrollTop = sc.scrollHeight;
}

function syncComposer() {
  const input = byId('composerInput');
  input.disabled = false;
  input.placeholder = isNotebook() ? 'Γράψε μια σημείωση' : 'Γράψε μήνυμα';
  byId('sendBtn').disabled = input.value.trim().length === 0;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 118) + 'px';
}

function render() {
  renderHeader();
  renderList();
  const showThread = openChatId !== null;
  byId('view-thread').hidden = showThread === false;
  byId('view-chats').hidden = showThread || tab !== 'chats';
  byId('view-calls').hidden = showThread || tab !== 'calls';
  if (showThread) renderThread();
  for (const pair of [['tab-chats', tab === 'chats'], ['tab-calls', tab === 'calls']]) {
    const b = byId(pair[0]);
    b.classList.toggle('is-active', pair[1]);
    b.setAttribute('aria-selected', pair[1] ? 'true' : 'false');
  }
  byId('pinCount').textContent = String(state.pinned.length);
  byId('unpinAll').disabled = state.pinned.length === 0;
  renderStats();
}

function openChat(id) {
  openChatId = id;
  byId('composerInput').value = '';
  syncComposer();
  render();
}

function setTab(next) {
  closeDrawer();
  tab = next;
  openChatId = null;
  render();
}

let press = null;
function clearPress() {
  if (press === null) return;
  clearTimeout(press.timer);
  press.row.classList.remove('pressing');
  press = null;
}

function bindList() {
  const ul = byId('chatlist');
  ul.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null || e.button === 2) return;
    clearPress();
    const timer = setTimeout(() => {
      if (press === null) return;
      press.fired = true;
      press.row.classList.remove('pressing');
      if (probes.vibrate) { try { navigator.vibrate(12); } catch { keepGoing(); } }
      openMenu(press.row, press.id);
    }, HOLD_MS);
    press = { row, id: row.dataset.id, x: e.clientX, y: e.clientY, timer, fired: false };
    row.classList.add('pressing');
  });
  ul.addEventListener('pointermove', (e) => {
    if (press === null) return;
    if (Math.abs(e.clientX - press.x) > MOVE_TOL || Math.abs(e.clientY - press.y) > MOVE_TOL) clearPress();
  });
  ul.addEventListener('pointerup', () => {
    if (press === null) return;
    const id = press.id;
    const fired = press.fired;
    clearPress();
    if (fired === false) openChat(id);
  });
  ul.addEventListener('pointercancel', clearPress);
  ul.addEventListener('scroll', clearPress, { passive: true });
  ul.addEventListener('contextmenu', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    e.preventDefault();
    clearPress();
    openMenu(row, row.dataset.id);
  });
  ul.addEventListener('keydown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(row.dataset.id); }
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); openMenu(row, row.dataset.id); }
  });
}

function openMenu(row, id) {
  menuChatId = id;
  byId('pinActionLabel').textContent = state.pinned.includes(id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  const menu = byId('ctxMenu');
  menu.hidden = false;
  const r = row.getBoundingClientRect();
  let left = r.left + 58;
  let top = r.bottom - 8;
  if (left + menu.offsetWidth > window.innerWidth - 10) left = window.innerWidth - menu.offsetWidth - 10;
  if (left < 10) left = 10;
  if (top + menu.offsetHeight > window.innerHeight - 10) top = Math.max(10, r.top - menu.offsetHeight + 8);
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  byId('pinAction').focus();
}

function closeMenu() {
  byId('ctxMenu').hidden = true;
  menuChatId = null;
}

function togglePin(id) {
  const before = [...state.pinned];
  const had = state.pinned.includes(id);
  state.pinned = had ? state.pinned.filter((x) => x !== id) : [...state.pinned, id];
  save();
  render();
  syncChatDrawer();
  showToast(had ? 'Ξεκαρφιτσώθηκε' : 'Καρφιτσώθηκε', () => { state.pinned = before; save(); render(); syncChatDrawer(); });
}

function showToast(text, undo) {
  clearTimeout(toastTimer);
  byId('toastText').textContent = text;
  undoFn = undo || null;
  byId('toastUndo').hidden = typeof undo !== 'function';
  byId('toast').hidden = false;
  toastTimer = setTimeout(() => { byId('toast').hidden = true; undoFn = null; }, 5200);
}

function ask(opts) {
  return new Promise((resolve) => {
    modalResolve = resolve;
    byId('modalTitle').textContent = opts.title;
    byId('modalText').textContent = opts.text || '';
    byId('modalField').hidden = opts.input === undefined;
    byId('modalInputLabel').textContent = opts.input ? opts.input.label : '';
    byId('modalInput').type = opts.input && opts.input.secret ? 'password' : 'text';
    byId('modalInput').value = opts.input ? opts.input.value || '' : '';
    byId('modalOk').textContent = opts.ok || 'Εντάξει';
    byId('modal').hidden = false;
    if (opts.input) byId('modalInput').focus(); else byId('modalOk').focus();
  });
}

function closeModal(value) {
  byId('modal').hidden = true;
  const r = modalResolve;
  modalResolve = null;
  if (r) r(value);
}

function openDrawer(mode) {
  const chat = currentChat();
  const resolved = mode === 'chat' && chat ? 'chat' : 'global';
  byId('globalBody').hidden = resolved !== 'global';
  byId('chatBody').hidden = resolved !== 'chat';
  byId('drawerTitle').textContent = resolved === 'chat' ? displayName(chat) : 'Ρυθμίσεις';
  byId('drawerIcon').replaceChildren(icon(resolved === 'chat' ? 'i-palette' : 'i-menu'));
  if (resolved === 'chat') syncChatDrawer(); else syncGlobalDrawer();
  byId('drawer').hidden = false;
  document.body.style.overflow = 'hidden';
  byId('drawerClose').focus();
}

function closeDrawer() {
  if (byId('drawer').hidden) return;
  byId('drawer').hidden = true;
  document.body.style.overflow = '';
}

function renderFeatures() {
  const host = byId('featureList');
  host.replaceChildren();
  for (const g of GROUPS) {
    const items = FEATURES.filter((f) => f.group === g.id);
    if (items.length === 0) continue;
    const on = items.filter((f) => state.features[f.id]).length;
    const acc = el('div', 'acc');
    const head = el('button', 'acc-head');
    head.type = 'button';
    head.dataset.section = g.id;
    head.setAttribute('aria-controls', 'acc-' + g.id);
    head.append(icon('i-chevron', 'chev'));
    head.append(el('span', null, g.label));
    head.append(el('em', 'acc-count', on + '/' + items.length));
    const panel = el('div', 'acc-panel');
    panel.id = 'acc-' + g.id;
    for (const f of items) {
      const row = el('div', 'feature');
      const txt = el('div', 'feature-text');
      txt.append(el('strong', null, f.label));
      txt.append(el('small', null, f.desc));
      const sw = el('button', 'switch');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.dataset.feature = f.id;
      sw.setAttribute('aria-checked', state.features[f.id] ? 'true' : 'false');
      sw.setAttribute('aria-label', f.label);
      sw.append(el('span'));
      row.append(txt, sw);
      panel.append(row);
    }
    acc.append(head, panel);
    host.append(acc);
  }
}

function syncAccordions() {
  for (const head of byId('globalBody').querySelectorAll('.acc-head')) {
    const on = openSection === head.dataset.section;
    head.setAttribute('aria-expanded', on ? 'true' : 'false');
    head.parentElement.classList.toggle('open', on);
    const panel = document.getElementById(head.getAttribute('aria-controls'));
    if (panel) panel.hidden = on === false;
  }
}

function renderCaps() {
  const ul = byId('capsList');
  ul.replaceChildren();
  for (const c of resolveCapabilities(probes)) {
    const li = el('li', c.supported ? 'cap ok' : 'cap');
    li.append(el('span', 'cap-dot'));
    const t = el('span', 'cap-text');
    t.append(el('strong', null, c.label));
    t.append(el('small', null, c.reason));
    li.append(t);
    ul.append(li);
  }
}

function radioItems(host) {
  return Array.from(host.querySelectorAll('[role="radio"]'));
}

function syncRadio(host) {
  const items = radioItems(host);
  if (items.length === 0) return;
  let idx = items.findIndex((x) => x.getAttribute('aria-checked') === 'true');
  if (idx < 0) idx = 0;
  items.forEach((x, i) => { x.tabIndex = i === idx ? 0 : -1; });
}

function bindRadio(host) {
  host.addEventListener('keydown', (e) => {
    const items = radioItems(host);
    if (items.length === 0) return;
    const node = e.target.closest('[role="radio"]');
    const cur = items.indexOf(node);
    if (cur < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % items.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + items.length) % items.length;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
    items[next].click();
  });
}

function currentEpoch() {
  return state.alarm.epoch + Math.floor(now() / EPOCH_MS) % 100000;
}

let alarmCache = { epoch: 0, token: '' };

async function refreshAlarm() {
  const e = currentEpoch();
  if (probes.subtleCrypto === false) { alarmCache = { epoch: e, token: '' }; return; }
  try {
    const k = await crypto.subtle.importKey('raw', unhex(state.alarm.key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('DIAULOS-BEACON-v1|' + e));
    alarmCache = { epoch: e, token: hexOf(new Uint8Array(sig)) };
  } catch {
    alarmCache = { epoch: e, token: '' };
  }
}

function renderStats() {
  const armed = state.features.alarmArmed;
  byId('alarmState').textContent = armed ? 'οπλισμένο' : 'ανενεργό';
  const a = alarmCache;
  byId('alarmToken').textContent = armed ? a.token.slice(0, 16) + '…' : '—';
  byId('alarmEpoch').textContent = String(a.epoch);
  state.relay = state.relay.filter((r) => now() - r.at < RELAY_TTL);
  byId('relayStats').textContent = state.features.relayEnabled ? state.relay.length + ' πλαίσια' : 'ανενεργή';
}

function syncMediaSeg() {
  const seg = byId('mediaSeg');
  for (const b of seg.querySelectorAll('.seg-btn')) {
    const on = b.dataset.mediaValue === state.mediaMode;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
}

function syncGlobalDrawer() {
  syncMediaSeg();
  renderFeatures();
  syncAccordions();
  renderCaps();
  byId('profileName').value = state.profile.name;
  paintAvatarSlot('profileAvatar', 'profilePhotoBtn', 'profilePhotoClear', state.profile.photo);
  byId('profileBadge').textContent = state.profile.photo ? 'φωτογραφία' : 'κενό';
  renderStats();
}

function renderPalettes(chat) {
  const seg = byId('paletteSeg');
  seg.replaceChildren();
  for (const p of PALETTES) {
    const b = el('button', 'seg-btn');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.palette = p.id;
    b.setAttribute('aria-checked', chat.appearance.palette === p.id ? 'true' : 'false');
    b.append(el('span', null, p.label));
    b.tabIndex = chat.appearance.palette === p.id ? 0 : -1;
    seg.append(b);
  }
  syncRadio(seg);
  const pal = paletteById(chat.appearance.palette);
  for (const pair of [['chipsIn', 'inColor'], ['chipsOut', 'outColor']]) {
    const host = byId(pair[0]);
    host.replaceChildren();
    for (const c of pal.colors) {
      const cls = pal.finish === 'flat' ? 'chip' : 'chip ' + pal.finish;
      const chip = el('button', cls);
      chip.type = 'button';
      chip.setAttribute('role', 'radio');
      chip.dataset.target = pair[1];
      chip.dataset.hex = c.hex;
      chip.style.backgroundColor = c.hex;
      chip.style.color = readableOn(c.hex, '#101619', '#f2f6f7');
      chip.setAttribute('aria-label', c.name);
      chip.setAttribute('aria-checked', chat.appearance[pair[1]] === c.hex ? 'true' : 'false');
      chip.tabIndex = chat.appearance[pair[1]] === c.hex ? 0 : -1;
      host.append(chip);
    }
    syncRadio(host);
  }
}

function syncChatDrawer() {
  const chat = currentChat();
  if (!chat) return;
  const a = sanitizeAppearance(chat.appearance);
  chat.appearance = a;
  const sw = byId('bgSwatches');
  sw.replaceChildren();
  for (const b of BACKGROUNDS) {
    const btn = el('button', 'swatch sw-' + b.id);
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.dataset.bg = b.id;
    btn.setAttribute('aria-checked', a.bg === b.id ? 'true' : 'false');
    btn.setAttribute('aria-label', b.label);
    btn.append(el('span', null, b.label));
    btn.tabIndex = a.bg === b.id ? 0 : -1;
    sw.append(btn);
  }
  syncRadio(sw);
  renderPalettes(chat);
  const cs = getComputedStyle(document.documentElement);
  byId('bubbleIn').value = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  byId('bubbleOut').value = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  byId('radiusRange').value = String(a.radius);
  byId('radiusVal').textContent = a.radius + 'px';
  byId('sizeRange').value = String(a.size);
  byId('sizeVal').textContent = SIZES[a.size];
  byId('densityRange').value = String(a.density);
  byId('densityVal').textContent = DENSITIES[a.density];
  byId('nickInput').value = chat.nickname;
  byId('noteInput').value = chat.note;
  paintAvatarSlot('contactAvatar', 'contactPhotoBtn', 'contactPhotoClear', chat.photo);
  if (chat.notebook === true && !chat.photo) {
    const node = byId('contactAvatar');
    node.replaceChildren();
    node.classList.add('glyph');
    node.append(icon('i-note'));
  }
  byId('fpValue').textContent = chat.fingerprint ? fpGroups(chat.fingerprint).join(' ') : '—';
  byId('fpState').textContent = chat.notebook === true
    ? 'τοπικό σημειωματάριο'
    : (chat.fingerprint ? (chat.verified ? 'επαληθευμένη' : 'μη επαληθευμένη') : 'δεν έχει ανταλλαγεί ταυτότητα');
  byId('fpVerifyBtn').disabled = chat.verified || chat.notebook === true || chat.fingerprint === '';
  byId('chatPinLabel').textContent = state.pinned.includes(chat.id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  byId('chatClearBtn').disabled = false;
  applyAppearance(chat);
}

function setAppearance(patch) {
  const chat = currentChat();
  if (!chat) return;
  chat.appearance = sanitizeAppearance({ ...chat.appearance, ...patch });
  save();
  syncChatDrawer();
  renderThread();
}

function pickPhoto(target) {
  photoTarget = target;
  byId('photoInput').value = '';
  byId('photoInput').click();
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (typeof file.size === 'number' && file.size > MAX_PHOTO_BYTES) { reject(new Error('πολύ μεγάλο αρχείο')); return; }
    const kind = typeof file.type === 'string' ? file.type : '';
    if (kind && kind.startsWith('image/') === false) { reject(new Error('δεν είναι εικόνα')); return; }
    if (kind === 'image/svg+xml') { reject(new Error('μη αποδεκτός τύπος εικόνας')); return; }
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('αποτυχία ανάγνωσης'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('μη έγκυρη εικόνα'));
      img.onload = () => {
        const size = 160;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  });
}

async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}

async function exportBackup() {
  if (probes.subtleCrypto === false) { showToast('Δεν υπάρχει κρυπτογράφηση σε αυτό το περιβάλλον'); return; }
  const res = await ask({ title: 'Εξαγωγή αντιγράφου', text: 'Το αρχείο κρυπτογραφείται με τη φράση που θα δώσεις. Χωρίς αυτή δεν ανοίγει.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εξαγωγή' });
  if (res === null) return;
  if (res.length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); return; }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(res, salt);
  const payload = new TextEncoder().encode(JSON.stringify({ kind: 'diaulos-preview-backup-v1', state }));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);
  const doc = { kind: 'diaulos-preview-backup-v1', kdf: 'pbkdf2-sha256-600000', salt: hexOf(salt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) };
  const blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diaulos-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('Το αντίγραφο γράφτηκε στο δίσκο');
}

function unhex(s) {
  if (typeof s !== 'string' || s.length === 0 || s.length % 2 !== 0 || /^[0-9a-fA-F]+$/.test(s) === false) {
    throw new Error('κακό hex');
  }
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function importBackup(file) {
  try {
    const doc = JSON.parse(await file.text());
    if (doc.kind !== 'diaulos-preview-backup-v1') { showToast('Άγνωστη μορφή αντιγράφου'); return; }
    const res = await ask({ title: 'Εισαγωγή αντιγράφου', text: 'Δώσε τη φράση με την οποία κρυπτογραφήθηκε. Τα τρέχοντα δεδομένα αντικαθίστανται.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εισαγωγή' });
    if (!res) return;
    const key = await deriveKey(res, unhex(doc.salt));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
    const parsed = JSON.parse(new TextDecoder().decode(pt));
    const before = sanitizeState(state, defaults());
    applyInto(state, sanitizeState(parsed.state, defaults()));
    save();
    applyTheme();
    render();
    syncGlobalDrawer();
    showToast('Το αντίγραφο φορτώθηκε', () => { applyInto(state, sanitizeState(before, defaults())); save(); applyTheme(); render(); syncGlobalDrawer(); });
  } catch {
    showToast('Λάθος φράση ή κατεστραμμένο αρχείο');
  }
}

async function eraseNow() {
  const res = await ask({ title: 'Καταστροφή κλειδιού βάσης', text: 'Σβήνονται μηνύματα, φωτογραφίες και προσαρμογές. Το κλειδί συναγερμού επιβιώνει. Γράψε ΣΒΗΣΙΜΟ για επιβεβαίωση.', input: { label: 'Επιβεβαίωση' }, ok: 'Καταστροφή' });
  if (res === null) return;
  if (res !== 'ΣΒΗΣΙΜΟ') { showToast('Δεν επιβεβαιώθηκε'); return; }
  const t = now();
  state.messages = [];
  state.profile = { name: 'Εγώ', photo: '' };
  state.chats = seedChats(t).map(blankChat);
  state.pinned = [];
  state.relay = [];
  state.alarm.epoch += 1;
  if (vaultOpen()) await vaultWrite(state);
  save();
  openChatId = null;
  render();
  syncGlobalDrawer();
  showToast('Το κλειδί καταστράφηκε. Εποχή ' + state.alarm.epoch);
}

async function init() {
  window.addEventListener('error', (e) => { console.error(e && e.message); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  window.addEventListener('unhandledrejection', (e) => { console.error(e && e.reason); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  byId('modalOk').addEventListener('click', () => closeModal(byId('modalField').hidden ? true : byId('modalInput').value));
  byId('modalCancel').addEventListener('click', () => closeModal(null));
  byId('modalScrim').addEventListener('click', () => closeModal(null));
  byId('modalInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); closeModal(byId('modalInput').value); }
  });
  await ensureVault();
  for (const c of state.chats) c.appearance = sanitizeAppearance(c.appearance);
  await refreshAlarm();
  save();
  applyTheme();
  bindList();
  for (const id of ['themeSeg', 'mediaSeg', 'paletteSeg', 'chipsIn', 'chipsOut', 'bgSwatches']) bindRadio(byId(id));
  render();
  syncComposer();
  syncGlobalDrawer();
  setInterval(renderStats, 5000);
  setInterval(() => { refreshAlarm(); }, 30000);
  setInterval(() => {
    if (vaultTick() && typeof location !== 'undefined' && typeof location.reload === 'function') location.reload();
  }, 15000);
  document.addEventListener('pointerdown', vaultTouch);
  document.addEventListener('keydown', vaultTouch);

  byId('topbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn === null) return;
    if (btn.dataset.act === 'menu') openDrawer(openChatId === null ? 'global' : 'chat');
    if (btn.dataset.act === 'back') { closeDrawer(); openChatId = null; render(); }
  });

  byId('tab-chats').addEventListener('click', () => setTab('chats'));
  byId('tab-calls').addEventListener('click', () => setTab('calls'));
  byId('drawerClose').addEventListener('click', () => {
    closeDrawer();
    const btn = byId('topbar').querySelector('[data-act="menu"]');
    if (btn) btn.focus();
  });
  byId('scrim').addEventListener('click', closeDrawer);

  byId('themeSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.theme = btn.dataset.themeValue;
    save();
    applyTheme();
    syncChatDrawer();
  });

  byId('mediaSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.mediaMode = sanitizeMode(btn.dataset.mediaValue);
    save();
    syncMediaSeg();
  });

  byId('globalBody').addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (head) {
      const sec = head.dataset.section;
      openSection = openSection === sec ? null : sec;
      syncAccordions();
      return;
    }
    const sw = e.target.closest('.switch');
    if (sw === null) return;
    const fid = sw.dataset.feature;
    state.features[fid] = !state.features[fid];
    if (fid === 'notesEnabled') applyNotes(state.features[fid]);
    save();
    renderFeatures();
    syncAccordions();
    render();
  });

  byId('profileName').addEventListener('change', () => {
    state.profile.name = sanitizeNickname(byId('profileName').value) || 'Εγώ';
    byId('profileName').value = state.profile.name;
    save();
    syncGlobalDrawer();
    showToast('Το όνομα αποθηκεύτηκε');
  });
  byId('profilePhotoBtn').addEventListener('click', () => pickPhoto('profile'));
  byId('profilePhotoClear').addEventListener('click', () => {
    state.profile.photo = '';
    save();
    syncGlobalDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('unpinAll').addEventListener('click', () => {
    if (state.pinned.length === 0) return;
    const before = [...state.pinned];
    state.pinned = [];
    save();
    render();
    showToast('Ξεκαρφιτσώθηκαν ' + before.length, () => { state.pinned = before; save(); render(); });
  });

  byId('exportBtn').addEventListener('click', () => { exportBackup(); });
  byId('importBtn').addEventListener('click', () => { byId('importInput').value = ''; byId('importInput').click(); });
  byId('eraseBtn').addEventListener('click', () => { eraseNow(); });
  byId('importInput').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importBackup(f);
  });

  byId('photoInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const data = await readPhoto(f);
      if (photoTarget === 'profile') {
        state.profile.photo = data;
        save();
        syncGlobalDrawer();
      } else {
        const chat = chatById(photoTarget);
        if (chat) { chat.photo = data; save(); render(); syncChatDrawer(); }
      }
      showToast('Η φωτογραφία αποθηκεύτηκε τοπικά');
    } catch {
      showToast('Δεν διαβάστηκε η εικόνα');
    }
  });

  byId('bgSwatches').addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (btn === null) return;
    setAppearance({ bg: btn.dataset.bg });
  });
  byId('paletteSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    const pal = paletteById(btn.dataset.palette);
    setAppearance({ palette: pal.id, inColor: pal.pick.in, outColor: pal.pick.out });
  });
  for (const hostId of ['chipsIn', 'chipsOut']) {
    byId(hostId).addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip === null) return;
      const patch = {};
      patch[chip.dataset.target] = chip.dataset.hex;
      setAppearance(patch);
    });
  }
  byId('bubbleIn').addEventListener('input', () => setAppearance({ inColor: byId('bubbleIn').value }));
  byId('bubbleOut').addEventListener('input', () => setAppearance({ outColor: byId('bubbleOut').value }));
  byId('radiusRange').addEventListener('input', () => setAppearance({ radius: byId('radiusRange').value }));
  byId('sizeRange').addEventListener('input', () => setAppearance({ size: byId('sizeRange').value }));
  byId('densityRange').addEventListener('input', () => setAppearance({ density: byId('densityRange').value }));
  byId('appearReset').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    const before = { ...chat.appearance };
    chat.appearance = { ...DEFAULT_APPEARANCE };
    save();
    syncChatDrawer();
    renderThread();
    showToast('Η εμφάνιση επανήλθε', () => { chat.appearance = before; save(); syncChatDrawer(); renderThread(); });
  });

  byId('nickInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.nickname = sanitizeNickname(byId('nickInput').value);
    save();
    render();
    syncChatDrawer();
    byId('drawerTitle').textContent = displayName(chat);
    showToast('Το ψευδώνυμο αποθηκεύτηκε');
  });
  byId('noteInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.note = sanitizeNote(byId('noteInput').value);
    save();
    showToast('Η σημείωση αποθηκεύτηκε');
  });
  byId('contactPhotoBtn').addEventListener('click', () => { if (openChatId) pickPhoto(openChatId); });
  byId('contactPhotoClear').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.photo = '';
    save();
    render();
    syncChatDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('fpVerifyBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Σύγκριση αποτυπώματος', text: 'Διάβασε από άλλη δίοδο και πληκτρολόγησε: ' + fpGroups(chat.fingerprint).join(' '), input: { label: 'Αποτύπωμα' }, ok: 'Σύγκριση' });
    if (!res) return;
    if (matches(chat.fingerprint, res)) {
      chat.verified = true;
      save();
      render();
      syncChatDrawer();
      showToast('Η ταυτότητα επαληθεύτηκε');
    } else {
      showToast('Δεν ταιριάζει. Μην συνεχίσεις τη συνομιλία.');
    }
  });

  byId('chatPinBtn').addEventListener('click', () => { if (openChatId) togglePin(openChatId); });
  byId('chatClearBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Εκκαθάριση μηνυμάτων', text: 'Σβήνονται μόνο τα μηνύματα αυτής της συνομιλίας. Μπορείς να αναιρέσεις αμέσως μετά.', ok: 'Εκκαθάριση' });
    if (res === null) return;
    const removed = state.messages.filter((m) => m.chatId === chat.id);
    state.messages = state.messages.filter((m) => m.chatId !== chat.id);
    save();
    render();
    showToast('Σβήστηκαν ' + removed.length + ' μηνύματα', () => { state.messages = state.messages.concat(removed); save(); render(); });
  });

  byId('pinAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) togglePin(id);
  });
  byId('openSettingsAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) { openChat(id); openDrawer('chat'); }
  });


  byId('toastUndo').addEventListener('click', () => {
    const fn = undoFn;
    undoFn = null;
    byId('toast').hidden = true;
    clearTimeout(toastTimer);
    if (fn) fn();
  });

  byId('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = byId('composerInput');
    const text = input.value.trim();
    if (text.length === 0 || openChatId === null) return;
    const at = now();
    const id = 'm' + at + '-' + randomHex(8);
    state.messages.push({ id, chatId: openChatId, dir: 'out', at, text });
    const chat = chatById(openChatId);
    if (chat) chat.lastAt = at;
    if (state.features.relayEnabled) state.relay.push({ id, chatId: openChatId, at });
    save();
    input.value = '';
    syncComposer();
    render();
    input.focus();
  });
  byId('composerInput').addEventListener('input', syncComposer);
  byId('composerInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey === false) { e.preventDefault(); byId('composer').requestSubmit(); }
  });

  document.addEventListener('pointerdown', (e) => {
    if (byId('ctxMenu').hidden) return;
    if (e.target.closest('#ctxMenu') || e.target.closest('.chatrow')) return;
    closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (byId('modal').hidden === false) { closeModal(null); return; }
    if (byId('ctxMenu').hidden === false) { closeMenu(); return; }
    if (byId('drawer').hidden === false) { closeDrawer(); return; }
    if (openChatId !== null) { openChatId = null; render(); }
  });
  window.addEventListener('resize', () => { if (byId('ctxMenu').hidden === false) closeMenu(); });
}

init();
})();
