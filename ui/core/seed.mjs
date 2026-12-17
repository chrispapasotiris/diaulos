// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Δύο δοκιμαστικοί βοηθοί ανάπτυξης με πραγματικό κείμενο εργασίας.

const MIN = 60000;

export function seedChats(now) {
  return [
    { id: 'dev-nikos', name: 'Νίκος Πυρήνας', role: 'βοηθός ανάπτυξης', lastAt: now - 4 * MIN },
    { id: 'dev-rea', name: 'Ρέα Κρυπτογράφου', role: 'βοηθός ανάπτυξης', lastAt: now - 52 * MIN }
  ];
}

export function seedMessages(now) {
  const at = (m) => now - m * MIN;
  return [
    { id: 's1', chatId: 'dev-nikos', dir: 'in', at: at(96), text: 'Πέρασαν και οι 65 έλεγχοι του πυρήνα. Το clippy δεν βγάζει λέξη.' },
    { id: 's2', chatId: 'dev-nikos', dir: 'out', at: at(93), text: 'Ωραία. Ο combiner δεσμεύει τώρα ciphertext και δημόσια κλειδιά;' },
    { id: 's3', chatId: 'dev-nikos', dir: 'in', at: at(90), text: 'Ναι. Ετικέτα, τα δύο μυστικά, το ciphertext και τα δύο κλειδιά. Άλλαξε οποιοδήποτε και αλλάζει το κλειδί.' },
    { id: 's4', chatId: 'dev-nikos', dir: 'out', at: at(88), text: 'Και η ετικέτα είναι δική μας, όχι του X-Wing. Να μην πουλήσουμε διαλειτουργία που δεν έχουμε.' },
    { id: 's5', chatId: 'dev-nikos', dir: 'in', at: at(4), text: 'Σωστά. Το σημείωσα στο σχόλιο του pq.rs. Επόμενο: ratchet και μηνύματα εκτός σειράς.' },
    { id: 's6', chatId: 'dev-rea', dir: 'in', at: at(180), text: 'Θραύση και ανασύνθεση: διπλότυπα, λάθος δείκτης, ημιτελή μετά το TTL. Όλα απορρίπτονται.' },
    { id: 's7', chatId: 'dev-rea', dir: 'out', at: at(176), text: 'Το μήκος φαίνεται καθόλου;' },
    { id: 's8', chatId: 'dev-rea', dir: 'in', at: at(171), text: 'Όχι. Κλάσεις padding πριν τη θραύση. Μήνυμα 100 και 200 byte βγάζουν ίδιο αριθμό πλαισίων.' },
    { id: 's9', chatId: 'dev-rea', dir: 'out', at: at(120), text: 'Και το κλειδί συναγερμού μένει ξεχωριστό από την ταυτότητα.' },
    { id: 's10', chatId: 'dev-rea', dir: 'in', at: at(52), text: 'Μένει. Επιβιώνει του σβησίματος και υπογράφει μόνο τη δήλωση κλοπής. Δεν ανοίγει τίποτα.' }
  ];
}
