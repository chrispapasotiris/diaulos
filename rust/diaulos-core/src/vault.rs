//! Το χρηματοκιβώτιο κρατά δύο ανεξάρτητα κλειδιά: της βάσης και του συναγερμού.
//! Το crypto-erase καταστρέφει μόνο το κλειδί της βάσης. Το κλειδί συναγερμού
//! επιβιώνει επίτηδες, ώστε η συσκευή να μπορεί ακόμη να δηλώσει κλοπή.

use crate::secret::Secret;
use rand::rngs::OsRng;
use rand::RngCore;

pub struct Vault {
    db: Option<Secret>,
    alarm: Secret,
    epoch: u64,
}

impl Vault {
    pub fn new() -> Self {
        let mut d = [0u8; 32];
        let mut a = [0u8; 32];
        OsRng.fill_bytes(&mut d);
        OsRng.fill_bytes(&mut a);
        Self {
            db: Some(Secret::new(d.to_vec())),
            alarm: Secret::new(a.to_vec()),
            epoch: 1,
        }
    }

    pub fn db_key(&self) -> Result<&[u8], String> {
        self.db
            .as_ref()
            .map(|s| s.expose())
            .ok_or_else(|| "το κλειδί της βάσης καταστράφηκε".to_string())
    }

    pub fn alarm_key(&self) -> &[u8] {
        self.alarm.expose()
    }

    pub fn epoch(&self) -> u64 {
        self.epoch
    }

    pub fn is_erased(&self) -> bool {
        self.db.is_none()
    }

    pub fn crypto_erase(&mut self) -> u64 {
        self.db = None;
        self.epoch += 1;
        self.epoch
    }
}

impl Default for Vault {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use base64::Engine;

    #[test]
    fn erase_keeps_alarm_only() {
        let mut v = Vault::new();
        let alarm_before = v.alarm_key().to_vec();
        assert!(v.db_key().is_ok());
        let e = v.crypto_erase();
        assert_eq!(e, 2);
        assert!(v.is_erased());
        assert!(v.db_key().is_err());
        assert_eq!(v.alarm_key(), &alarm_before[..]);
    }

    #[test]
    fn alarm_key_usable_after_erase() {
        let mut v = Vault::new();
        v.crypto_erase();
        let b64 = base64::engine::general_purpose::STANDARD.encode(v.alarm_key());
        let t = crate::alarm::token(&b64, v.epoch()).unwrap();
        assert!(crate::alarm::verify(&b64, &t, v.epoch(), 1));
    }

    #[test]
    fn repeated_erase_advances_epoch() {
        let mut v = Vault::new();
        v.crypto_erase();
        assert_eq!(v.crypto_erase(), 3);
    }
}
