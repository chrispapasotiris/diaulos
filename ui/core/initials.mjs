// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ενιαίο όνομα -> ένα γράμμα. Ονοματεπώνυμο -> πρώτο γράμμα πρώτου και τελευταίου λέξης.
// Οι τόνοι αφαιρούνται ώστε το εικονίδιο να δείχνει καθαρό κεφαλαίο.

const TONED = 'άέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ';
const PLAIN = 'αεηιουωιυιυΑΕΗΙΟΥΩΙΥ';

export function stripAccents(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const i = TONED.indexOf(ch);
    out += i >= 0 ? PLAIN[i] : ch;
  }
  return out;
}

export function initials(name) {
  const clean = stripAccents(name).trim().replace(/\s+/g, ' ');
  if (clean.length === 0) return '?';
  const words = clean.split(' ').filter(Boolean);
  const first = words[0][0];
  if (words.length === 1) return first.toLocaleUpperCase('el-GR');
  const last = words[words.length - 1][0];
  return (first + last).toLocaleUpperCase('el-GR');
}
