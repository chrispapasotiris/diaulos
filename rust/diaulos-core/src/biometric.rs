//! Βιομετρική πόρτα ως δεύτερη επιλογή, ανενεργή εξ ορισμού.
//! Η ταύτιση γίνεται στο υλικό, ποτέ μέσα στην εφαρμογή. Εδώ ζει μόνο η πολιτική:
//! μετά από Ν αποτυχίες η πόρτα καίγεται και ξανανοίγει μόνο με κωδικό.

#[derive(Debug, PartialEq, Eq)]
pub enum Door {
    Off,
    Open,
    Retry(u32),
    Burned,
}

pub struct SecondDoor {
    enabled: bool,
    burned: bool,
    fails: u32,
    max: u32,
}

impl SecondDoor {
    pub fn new(max: u32) -> Self {
        Self {
            enabled: false,
            burned: false,
            fails: 0,
            max: max.max(1),
        }
    }

    /// Απαιτεί ρητή απόδειξη ότι πέτυχε ο κωδικός. Χωρίς αυτή δεν ανοίγει.
    pub fn enable(&mut self, passcode_ok: bool) -> Result<(), String> {
        if !passcode_ok {
            return Err("η βιομετρική πόρτα ανοίγει μόνο μετά από κωδικό".to_string());
        }
        self.enabled = true;
        self.burned = false;
        self.fails = 0;
        Ok(())
    }

    pub fn disable(&mut self) {
        self.enabled = false;
        self.fails = 0;
    }

    pub fn is_enabled(&self) -> bool {
        self.enabled
    }

    pub fn fails(&self) -> u32 {
        self.fails
    }

    pub fn attempt(&mut self, matched: bool) -> Door {
        if self.burned {
            return Door::Burned;
        }
        if !self.enabled {
            return Door::Off;
        }
        if matched {
            self.fails = 0;
            return Door::Open;
        }
        self.fails += 1;
        if self.fails >= self.max {
            self.burned = true;
            self.enabled = false;
            return Door::Burned;
        }
        Door::Retry(self.max - self.fails)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn enable_needs_passcode() {
        let mut d = SecondDoor::new(3);
        assert!(d.enable(false).is_err());
        assert!(!d.is_enabled());
    }

    #[test]
    fn off_by_default() {
        let mut d = SecondDoor::new(3);
        assert!(!d.is_enabled());
        assert_eq!(d.attempt(true), Door::Off);
    }

    #[test]
    fn success_resets_failures() {
        let mut d = SecondDoor::new(3);
        d.enable(true).unwrap();
        assert_eq!(d.attempt(false), Door::Retry(2));
        assert_eq!(d.attempt(false), Door::Retry(1));
        assert_eq!(d.attempt(true), Door::Open);
        assert_eq!(d.fails(), 0);
    }

    #[test]
    fn burns_and_needs_passcode() {
        let mut d = SecondDoor::new(2);
        d.enable(true).unwrap();
        assert_eq!(d.attempt(false), Door::Retry(1));
        assert_eq!(d.attempt(false), Door::Burned);
        assert!(!d.is_enabled());
        assert_eq!(d.attempt(true), Door::Burned);
        d.enable(true).unwrap();
        assert_eq!(d.attempt(true), Door::Open);
    }
}
