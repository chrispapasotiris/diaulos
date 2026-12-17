// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Εμφάνιση ανά συνομιλία: φόντο, παλέτα, χρώματα, στρογγύλεμα, μέγεθος, πυκνότητα.

export const BACKGROUNDS = [
  { id: 'plain', label: 'Ενιαίο' },
  { id: 'carbon', label: 'Κάρβουνο' },
  { id: 'petrol', label: 'Πετρόλ' },
  { id: 'amber', label: 'Κεχριμπάρι' },
  { id: 'grid', label: 'Πλέγμα' },
  { id: 'paper', label: 'Χαρτί' }
];

export const PALETTES = [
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

export const SIZES = ['μικρό', 'κανονικό', 'μεγάλο'];
export const DENSITIES = ['αραιή', 'κανονική', 'πυκνή'];
export const FONT_PX = [13, 14.5, 16.5];
export const PADS = ['7px 11px', '9px 13px', '12px 16px'];
export const GAPS = [13, 7, 3];

export const DEFAULT_APPEARANCE = {
  bg: 'plain', inColor: '', outColor: '', radius: 16, size: 1, density: 1, palette: 'base', finish: 'flat'
};

export function paletteById(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

export function isHex(v) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
}

export function clampInt(v, lo, hi, fallback) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(hi, Math.max(lo, n));
}

export function sanitizeAppearance(raw) {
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

export function luminance(hex) {
  if (isHex(hex) === false) return 0;
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function readableOn(hex, dark, light) {
  return luminance(hex) > 0.42 ? dark : light;
}

export function hexToRgba(hex, alpha) {
  if (isHex(hex) === false) return 'rgba(0,0,0,' + alpha + ')';
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

export function displayName(chat) {
  const nick = typeof chat.nickname === 'string' ? chat.nickname.trim() : '';
  return nick.length > 0 ? nick : chat.name;
}

export function avatarOf(chat) {
  if (typeof chat.photo === 'string' && chat.photo.startsWith('data:image/')) {
    return { kind: 'photo', value: chat.photo };
  }
  return { kind: 'initials', value: displayName(chat) };
}

export function sanitizeNickname(v) {
  return String(v ?? '').trim().slice(0, 40);
}

export function sanitizeNote(v) {
  return String(v ?? '').trim().slice(0, 240);
}
