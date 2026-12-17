# Δίαυλος

Messenger κειμένου για **κινητό μόνο**. Android πρώτα. LineageOS, CalyxOS, GrapheneOS στη δεύτερη μοίρα.
Τα Linux κινητά (Nura, Plasma Mobile, Mobian, PureOS, Ubuntu Touch) μπαίνουν μόνο ως headless κόμβοι, χωρίς UI.
Το λάπτοπ είναι όργανο ελέγχου και κάτοχος αρχείου ανάκτησης, όχι πλατφόρμα-στόχος.

## Τι υπάρχει σε αυτό το στάδιο

- `rust/diaulos-core` — φάκελος Argon2id + AES-256-GCM, πλαίσια σταθερού μεγέθους με θραύση/ανασύνθεση και όρια, μηχανή κλιμάκωσης προσπαθειών.
- `ui/core` — καθαρή λογική χωρίς DOM/δίκτυο/storage: κρυφή προεπισκόπηση και ανάλυση δυνατοτήτων με fail-closed.
- `tests` — έλεγχοι Node για την καθαρή λογική.
- `scripts/gates.sh` — fmt, clippy, cargo test, lint, node tests, build, smoke.

## Τι δεν υπάρχει ακόμα

PQ συμφωνία κλειδιού, ratchet, μεταφορές (LAN/BLE/Wi-Fi), ταχυδρομείο, συναγερμός κλοπής, Android κέλυφος.
Κανένα gradle, κανένα APK, κανένα adb, κανένα push.

## Έλεγχοι

    bash scripts/gates.sh

Άδεια: PolyForm Noncommercial 1.0.0.
