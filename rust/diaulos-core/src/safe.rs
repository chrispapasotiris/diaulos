//! Το χρηματοκιβώτιο της εφαρμογής: το κλειδί της βάσης είναι τυλιγμένο με
//! KEK από Argon2id και ξεκλειδώνει μόνο με τη σωστή φράση. Λάθος προσπάθειες
//! περνούν από την κλιμάκωση, ο εξαναγκαστικός κωδικός σβήνει τα πάντα,
//! και η αδράνεια κλειδώνει μόνη της. Το ξεκλείδωτο κλειδί ζει μόνο στη μνήμη.
//!
//! Η παραγωγή χρησιμοποιεί envelope::STRONG. Οι έλεγχοι περνούν TEST,
//! γιατί το κόστος γράφεται στον φάκελο και το άνοιγμα το διαβάζει από εκεί.

use crate::envelope::{self, Cost};
use crate::lockout::{Decision, Lockout};
use crate::store::Store;
use crate::vault::Vault;
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};
use zeroize::Zeroizing;

const DURESS_MARK: &[u8] = b"DIAULOS-DURESS-v1";

#[derive(Debug, PartialEq, Eq)]
pub enum Access {
    Unlocked,
    Retry,
    Wait(u64),
    Erased,
    Duress,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct SafeState {
    pub wrapped: String,
    pub duress: Option<String>,
    pub alarm_key: String,
    pub epoch: u64,
    pub erase_armed: bool,
    pub idle_secs: u64,
    pub store: Store,
    pub erased: bool,
}

pub struct Safe {
    state: SafeState,
    key: Option<Zeroizing<[u8; 32]>>,
    lockout: Lockout,
    last: u64,
    min_m_kib: u32,
}

impl Safe {
    pub fn create(
        pass: &str,
        duress: Option<&str>,
        erase_armed: bool,
        idle_secs: u64,
    ) -> Result<Self, String> {
        Self::create_with(pass, duress, erase_armed, idle_secs, envelope::STRONG)
    }

    pub fn create_with(
        pass: &str,
        duress: Option<&str>,
        erase_armed: bool,
        idle_secs: u64,
        cost: Cost,
    ) -> Result<Self, String> {
        let v = Vault::new();
        let wrapped = envelope::seal_with(pass, v.db_key()?, cost)?;
        let du = match duress {
            Some(d) => Some(envelope::seal_with(d, DURESS_MARK, cost)?),
            None => None,
        };
        let state = SafeState {
            wrapped,
            duress: du,
            alarm_key: B64.encode(v.alarm_key()),
            epoch: v.epoch(),
            erase_armed,
            idle_secs,
            store: Store::new(),
            erased: false,
        };
        Ok(Self {
            state,
            key: None,
            lockout: Lockout::new(erase_armed),
            last: 0,
            min_m_kib: cost.m_kib,
        })
    }

    pub fn from_state(state: SafeState) -> Self {
        Self::from_state_with(state, envelope::STRONG.m_kib)
    }

    pub fn from_state_with(state: SafeState, min_m_kib: u32) -> Self {
        let armed = state.erase_armed;
        Self {
            state,
            key: None,
            lockout: Lockout::new(armed),
            last: 0,
            min_m_kib,
        }
    }

    pub fn state(&self) -> &SafeState {
        &self.state
    }

    pub fn is_unlocked(&self) -> bool {
        self.key.is_some()
    }

    pub fn epoch(&self) -> u64 {
        self.state.epoch
    }

    pub fn alarm_key(&self) -> &str {
        &self.state.alarm_key
    }

    pub fn ids(&self) -> Vec<String> {
        self.state.store.ids()
    }

    pub fn lock(&mut self) {
        self.key = None;
    }

    pub fn touch(&mut self, now: u64) {
        if self.key.is_some() {
            self.last = now;
        }
    }

    pub fn tick(&mut self, now: u64) -> bool {
        if self.key.is_some()
            && self.state.idle_secs > 0
            && now.saturating_sub(self.last) >= self.state.idle_secs
        {
            self.lock();
            return true;
        }
        false
    }

    fn erase(&mut self) {
        self.key = None;
        self.state.store.wipe();
        self.state.wrapped = String::new();
        self.state.duress = None;
        self.state.epoch += 1;
        self.state.erased = true;
    }

    pub fn attempt(&mut self, now: u64, pass: &str) -> Result<Access, String> {
        if self.state.erased {
            return Ok(Access::Erased);
        }
        let until = self.lockout.locked_until();
        if now < until {
            return Ok(Access::Wait(until - now));
        }
        let duress_hit = match &self.state.duress {
            Some(d) => envelope::open_with_min(pass, d, self.min_m_kib).is_ok(),
            None => false,
        };
        if duress_hit {
            self.erase();
            return Ok(Access::Duress);
        }
        let opened = envelope::open_with_min(pass, &self.state.wrapped, self.min_m_kib);
        let correct = opened.is_ok();
        match self.lockout.attempt(now, correct) {
            Decision::Unlocked => {
                let raw = opened?;
                if raw.len() != 32 {
                    return Err("κακό μήκος κλειδιού".to_string());
                }
                let mut k = [0u8; 32];
                k.copy_from_slice(&raw);
                self.key = Some(Zeroizing::new(k));
                self.last = now;
                Ok(Access::Unlocked)
            }
            Decision::Retry => Ok(Access::Retry),
            Decision::Wait(s) => Ok(Access::Wait(s)),
            Decision::Erase => {
                self.erase();
                Ok(Access::Erased)
            }
        }
    }

    pub fn put(&mut self, id: &str, data: &[u8], now: u64) -> Result<(), String> {
        let k = self.key.as_ref().ok_or_else(|| "κλειδωμένο".to_string())?;
        self.state.store.put(&k[..], id, data, now)?;
        self.last = now;
        Ok(())
    }

    pub fn get(&mut self, id: &str, now: u64) -> Result<Vec<u8>, String> {
        let k = self.key.as_ref().ok_or_else(|| "κλειδωμένο".to_string())?;
        let out = self.state.store.get(&k[..], id)?;
        self.last = now;
        Ok(out)
    }

    pub fn delete(&mut self, id: &str, now: u64) -> Result<bool, String> {
        if self.key.is_none() {
            return Err("κλειδωμένο".to_string());
        }
        self.last = now;
        Ok(self.state.store.delete(id, now))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const PASS: &str = "έξι λέξεις για το χρηματοκιβώτιο";

    #[test]
    fn unlock_write_read_lock() {
        let mut s = Safe::create_with(PASS, None, false, 0, envelope::TEST).unwrap();
        assert!(!s.is_unlocked());
        assert!(s.put("a", b"x", 0).is_err());
        assert_eq!(s.attempt(0, PASS).unwrap(), Access::Unlocked);
        s.put("a", b"simeiosi", 1).unwrap();
        assert_eq!(s.get("a", 2).unwrap(), b"simeiosi".to_vec());
        s.lock();
        assert!(s.get("a", 3).is_err());
    }

    #[test]
    fn wrong_pass_escalates() {
        let mut s = Safe::create_with(PASS, None, false, 0, envelope::TEST).unwrap();
        assert_eq!(s.attempt(0, "λάθος").unwrap(), Access::Retry);
        assert_eq!(s.attempt(1, "λάθος").unwrap(), Access::Retry);
        assert_eq!(s.attempt(2, "λάθος").unwrap(), Access::Wait(900));
        assert!(!s.is_unlocked());
    }

    #[test]
    fn duress_erases_everything() {
        let mut s =
            Safe::create_with(PASS, Some("κάτω από πίεση"), true, 0, envelope::TEST).unwrap();
        s.attempt(0, PASS).unwrap();
        s.put("a", b"x", 1).unwrap();
        let before = s.epoch();
        assert_eq!(s.attempt(2, "κάτω από πίεση").unwrap(), Access::Duress);
        assert!(s.ids().is_empty());
        assert!(!s.is_unlocked());
        assert_eq!(s.epoch(), before + 1);
        assert_eq!(s.attempt(3, PASS).unwrap(), Access::Erased);
    }

    #[test]
    fn idle_locks_and_touch_extends() {
        let mut s = Safe::create_with(PASS, None, false, 60, envelope::TEST).unwrap();
        s.attempt(0, PASS).unwrap();
        assert!(!s.tick(59));
        s.touch(59);
        assert!(!s.tick(100));
        assert!(s.tick(119));
        assert!(!s.is_unlocked());
    }

    #[test]
    fn state_roundtrip_keeps_no_plaintext() {
        let mut s = Safe::create_with(PASS, None, false, 0, envelope::TEST).unwrap();
        s.attempt(0, PASS).unwrap();
        s.put("a", b"musteri", 1).unwrap();
        let snapshot = s.state().clone();
        let json = serde_json::to_string(&snapshot).unwrap();
        assert!(!json.contains("musteri"));
        let mut back = Safe::from_state_with(snapshot, envelope::TEST.m_kib);
        assert!(!back.is_unlocked());
        assert_eq!(back.attempt(0, PASS).unwrap(), Access::Unlocked);
        assert_eq!(back.get("a", 1).unwrap(), b"musteri".to_vec());
    }

    #[test]
    fn armed_erase_after_escalation() {
        let mut s = Safe::create_with(PASS, None, true, 0, envelope::TEST).unwrap();
        let mut t = 0;
        for _ in 0..5 {
            s.attempt(t, "λάθος").unwrap();
            t += 10_800;
        }
        assert_eq!(s.attempt(t, "λάθος").unwrap(), Access::Erased);
        assert!(s.state().erased);
    }

    #[test]
    fn delete_requires_unlock() {
        let mut s = Safe::create_with(PASS, None, false, 0, envelope::TEST).unwrap();
        assert!(s.delete("a", 0).is_err());
        s.attempt(0, PASS).unwrap();
        s.put("a", b"x", 1).unwrap();
        assert!(s.delete("a", 2).unwrap());
        assert!(s.ids().is_empty());
    }

    #[test]
    fn cooldown_costs_nothing_and_correct_waits() {
        let mut s = Safe::create_with(PASS, Some("πίεση"), false, 0, envelope::TEST).unwrap();
        s.attempt(0, "λάθος").unwrap();
        s.attempt(1, "λάθος").unwrap();
        assert_eq!(s.attempt(2, "λάθος").unwrap(), Access::Wait(900));
        assert_eq!(s.attempt(3, PASS).unwrap(), Access::Wait(899));
        assert_eq!(s.attempt(3, "πίεση").unwrap(), Access::Wait(899));
        assert!(!s.is_unlocked());
        assert_eq!(s.attempt(902, PASS).unwrap(), Access::Unlocked);
    }

    #[test]
    fn production_floor_rejects_cheap_state() {
        let s = Safe::create_with(PASS, None, false, 0, envelope::TEST).unwrap();
        let snapshot = s.state().clone();
        let mut strict = Safe::from_state(snapshot);
        assert_eq!(strict.attempt(0, PASS).unwrap(), Access::Retry);
        assert!(!strict.is_unlocked());
    }

    #[test]
    fn erase_drops_duress_blob() {
        let mut s = Safe::create_with(PASS, Some("πίεση"), true, 0, envelope::TEST).unwrap();
        s.attempt(0, PASS).unwrap();
        s.attempt(1, "πίεση").unwrap();
        assert!(s.state().duress.is_none());
        assert!(s.state().wrapped.is_empty());
    }
}
