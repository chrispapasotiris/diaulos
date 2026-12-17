// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Σύγκριση αποτυπώματος εκτός καναλιού. Ο χρήστης το διαβάζει δυνατά ή το σκανάρει.

export function normalizeFingerprint(s) {
  return String(s ?? '').toLowerCase().replace(/[^0-9a-f]/g, '');
}

export function matches(expected, entered) {
  const a = normalizeFingerprint(expected);
  const b = normalizeFingerprint(entered);
  if (a.length === 0 || b.length === 0) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function groups(fp) {
  const n = normalizeFingerprint(fp);
  const out = [];
  for (let i = 0; i < n.length; i += 8) out.push(n.slice(i, i + 8));
  return out;
}

export function shortLabel(fp) {
  const n = normalizeFingerprint(fp);
  return n.length >= 8 ? `${n.slice(0, 4)} ${n.slice(4, 8)}` : '—';
}
