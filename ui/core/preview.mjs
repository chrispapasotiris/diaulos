// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Η συνάρτηση δεν δέχεται κείμενο μηνύματος. Δεν μπορεί να διαρρεύσει ό,τι δεν λαμβάνει.
// Το μήκος είναι σταθερό και δεν εξαρτάται από το πραγματικό μήνυμα.

const ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω0123456789';
export const PREVIEW_LEN = 24;

function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function hiddenPreview(chatId) {
  const id = String(chatId ?? '');
  let h = fnv1a(id) || 0x9e3779b9;
  let out = '';
  for (let i = 0; i < PREVIEW_LEN; i += 1) {
    h = Math.imul(h ^ (h >>> 15), 0x2545f491) >>> 0;
    out += ALPHABET[h % ALPHABET.length];
  }
  return out;
}

export function hiddenPreviewList(chatIds) {
  return chatIds.map((id) => ({ id, preview: hiddenPreview(id) }));
}
