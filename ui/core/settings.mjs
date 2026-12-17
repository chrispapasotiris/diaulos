// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
export const FEATURES = [
  { id: 'hidePreview', label: 'Απόκρυψη προεπισκόπησης', desc: 'Στη λίστα μπαίνει τυχαίο κείμενο σταθερού μήκους με θόλωμα. Το πραγματικό κείμενο δεν μπαίνει στη σελίδα.', def: false, group: 'privacy' },
  { id: 'hideNames', label: 'Απόκρυψη ονομάτων', desc: 'Αντί για όνομα φαίνεται το αποτύπωμα της συνομιλίας.', def: false, group: 'privacy' },
  { id: 'warnUnverified', label: 'Προειδοποίηση μη επαληθευμένων', desc: 'Ρητή ένδειξη μέσα στη συνομιλία όταν δεν έχει γίνει σύγκριση αποτυπώματος εκτός καναλιού.', def: true, group: 'privacy' },
  { id: 'alarmArmed', label: 'Συναγερμός κλοπής', desc: 'Περιστρεφόμενο αναγνωριστικό ανά εποχή. Το κλειδί επιβιώνει του σβησίματος και δεν ανοίγει δεδομένα.', def: false, group: 'safety' },
  { id: 'eraseArmed', label: 'Σβήσιμο μετά από αποτυχίες', desc: 'Μετά την κλιμάκωση των τριών ωρών καταστρέφεται το κλειδί της βάσης. Μη αναστρέψιμο χωρίς αντίγραφο.', def: false, group: 'safety' },
  { id: 'relayEnabled', label: 'Ουρά αναμετάδοσης', desc: 'Κρατά εξερχόμενα πλαίσια με χρόνο ζωής και όρια. Τοπική προσομοίωση, κανένα δίκτυο.', def: false, group: 'network' },
  { id: 'notesEnabled', label: 'Σημειωματάριο', desc: 'Τοπικό σημειωματάριο στη λίστα, άδειο από προεπιλογή. Αν το κλείσεις, αφαιρείται μαζί με τα κείμενά του και μπορείς να αναιρέσεις αμέσως.', def: true, group: 'look' },
  { id: 'compactList', label: 'Πυκνή λίστα', desc: 'Μικρότερα εικονίδια και λιγότερος κάθετος χώρος ανά συνομιλία.', def: false, group: 'look' }
];

export const GROUPS = [
  { id: 'privacy', label: 'Απόκρυψη' },
  { id: 'safety', label: 'Ασφάλεια' },
  { id: 'network', label: 'Δίκτυο' },
  { id: 'look', label: 'Εμφάνιση λίστας' }
];

export function featureDefaults() {
  const out = {};
  for (const f of FEATURES) out[f.id] = f.def;
  return out;
}

export function sanitizeFeatures(raw) {
  const base = featureDefaults();
  if (raw === null || typeof raw !== 'object') return base;
  for (const f of FEATURES) {
    if (typeof raw[f.id] === 'boolean') base[f.id] = raw[f.id];
  }
  return base;
}

export function byGroup(id) {
  return FEATURES.filter((f) => f.group === id);
}
