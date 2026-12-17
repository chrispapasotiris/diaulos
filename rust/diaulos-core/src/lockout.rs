//! Μηχανή κλιμάκωσης προσπαθειών. Είναι UX, όχι σύνορο ασφαλείας:
//! ο επιτιθέμενος με το αρχείο κάνει μαντεψιές εκτός εφαρμογής.
//! Το πραγματικό σύνορο είναι η εντροπία του passphrase ή το hardware throttling.
//! Μετά τις τρεις ώρες: crypto-erase αν είναι οπλισμένο, όχι μόνιμη απαγόρευση.
//!
//! Σύμβαση χρόνου: αποτυχία στη στιγμή t με διάρκεια d κλειδώνει μέχρι t + d.
//! Στη στιγμή t + d το κλείδωμα έχει λήξει και η επόμενη προσπάθεια μετριέται κανονικά.

#[derive(Debug, PartialEq, Eq)]
pub enum Decision {
    Unlocked,
    Retry,
    Wait(u64),
    Erase,
}

pub struct Lockout {
    fails: u32,
    until: u64,
    erase_armed: bool,
}

impl Lockout {
    pub fn new(erase_armed: bool) -> Self {
        Self {
            fails: 0,
            until: 0,
            erase_armed,
        }
    }

    pub fn fails(&self) -> u32 {
        self.fails
    }

    pub fn locked_until(&self) -> u64 {
        self.until
    }

    pub fn attempt(&mut self, now: u64, correct: bool) -> Decision {
        if now < self.until {
            return Decision::Wait(self.until - now);
        }
        if correct {
            self.fails = 0;
            self.until = 0;
            return Decision::Unlocked;
        }
        self.fails += 1;
        match self.fails {
            1 | 2 => Decision::Retry,
            3 => {
                self.until = now + 900;
                Decision::Wait(900)
            }
            4 => {
                self.until = now + 3_600;
                Decision::Wait(3_600)
            }
            5 => {
                self.until = now + 10_800;
                Decision::Wait(10_800)
            }
            _ => {
                if self.erase_armed {
                    Decision::Erase
                } else {
                    self.until = now + 10_800;
                    Decision::Wait(10_800)
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn schedule() {
        let mut l = Lockout::new(false);
        assert_eq!(l.attempt(0, false), Decision::Retry);
        assert_eq!(l.attempt(1, false), Decision::Retry);
        assert_eq!(l.attempt(2, false), Decision::Wait(900));
        assert_eq!(l.locked_until(), 902);
        assert_eq!(l.attempt(902, false), Decision::Wait(3_600));
        assert_eq!(l.attempt(4_502, false), Decision::Wait(10_800));
        assert_eq!(l.attempt(15_302, false), Decision::Wait(10_800));
    }

    #[test]
    fn cooldown_consumes_nothing() {
        let mut l = Lockout::new(true);
        l.attempt(0, false);
        l.attempt(1, false);
        l.attempt(2, false);
        let before = l.fails();
        assert_eq!(l.attempt(3, true), Decision::Wait(899));
        assert_eq!(l.fails(), before);
    }

    #[test]
    fn correct_during_cooldown_is_rejected() {
        let mut l = Lockout::new(false);
        l.attempt(0, false);
        l.attempt(1, false);
        l.attempt(2, false);
        assert_eq!(l.attempt(901, true), Decision::Wait(1));
        assert_eq!(l.attempt(902, true), Decision::Unlocked);
    }

    #[test]
    fn erase_only_when_armed() {
        let mut armed = Lockout::new(true);
        let mut t = 0;
        for _ in 0..5 {
            armed.attempt(t, false);
            t = armed.locked_until();
        }
        assert_eq!(armed.attempt(t, false), Decision::Erase);

        let mut plain = Lockout::new(false);
        let mut t = 0;
        for _ in 0..5 {
            plain.attempt(t, false);
            t = plain.locked_until();
        }
        assert_eq!(plain.attempt(t, false), Decision::Wait(10_800));
    }

    #[test]
    fn success_resets() {
        let mut l = Lockout::new(true);
        l.attempt(0, false);
        l.attempt(1, false);
        assert_eq!(l.attempt(2, false), Decision::Wait(900));
        assert_eq!(l.attempt(902, true), Decision::Unlocked);
        assert_eq!(l.fails(), 0);
        assert_eq!(l.locked_until(), 0);
        assert_eq!(l.attempt(903, false), Decision::Retry);
    }
}
