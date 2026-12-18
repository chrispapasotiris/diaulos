// Καθαρή πολιτική καθαρισμού metadata. Η αφαίρεση γίνεται στον πυρήνα.
// Εδώ αποφασίζεται μόνο αν ρωτά, αν καθαρίζει πάντα, ή ποτέ.
export const MEDIA_MODES = ['ask', 'always', 'never'];
export const DEFAULT_MEDIA_MODE = 'ask';
export const MAX_ATTACH_BYTES = 32 * 1024 * 1024;

export const STRIP_CATEGORIES = [
  'Τοποθεσία GPS',
  'Ημερομηνία λήψης',
  'Κατασκευαστής και μοντέλο',
  'Λογισμικό επεξεργασίας',
  'Σχόλια και IPTC',
  'Προφίλ χρώματος ICC',
  'Χρόνοι δημιουργίας βίντεο'
];

export function sanitizeMode(v) {
  return MEDIA_MODES.includes(v) ? v : DEFAULT_MEDIA_MODE;
}

export function kindOf(mime) {
  if (typeof mime !== 'string') return 'other';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  return 'other';
}

export function needsConfirm(mode, kind) {
  return sanitizeMode(mode) === 'ask' && (kind === 'image' || kind === 'video');
}

export function shouldScrub(mode, choice) {
  const m = sanitizeMode(mode);
  if (m === 'always') return true;
  if (m === 'never') return false;
  return choice === true;
}

export function sizeOk(bytes) {
  return Number.isFinite(bytes) && bytes > 0 && bytes <= MAX_ATTACH_BYTES;
}
