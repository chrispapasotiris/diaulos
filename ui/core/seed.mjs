// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ένα τοπικό σημειωματάριο, άδειο. Καμία συνομιλία και κανένα έτοιμο κείμενο.

export function seedChats(now) {
  return [
    { id: 'notes', name: 'notes', role: 'σημειωματάριο', notebook: true, lastAt: now }
  ];
}

export function seedMessages() {
  return [];
}
