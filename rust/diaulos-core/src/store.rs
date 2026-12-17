//! Κρυπτογραφημένη αποθήκη εγγραφών. Κάθε εγγραφή έχει δικό της nonce και
//! το αναγνωριστικό της δεσμεύεται στο AAD, οπότε μεταφορά ciphertext σε
//! άλλη εγγραφή απορρίπτεται.
//!
//! Η σφραγίδα διαγραφής γράφεται μία φορά και δεν μετακινείται από επαναλημμένη
//! κλήση, ώστε ο συγχρονισμός newest-wins να μη βλέπει ψεύτικη νεότερη διαγραφή.

use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use rand::rngs::OsRng;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

const TAG: &str = "DIAULOS-REC-v1";

#[derive(Serialize, Deserialize, Clone)]
pub struct Record {
    pub nonce: String,
    pub ct: String,
    pub at: u64,
}

#[derive(Serialize, Deserialize, Clone, Default)]
pub struct Store {
    pub records: BTreeMap<String, Record>,
    pub tombstones: BTreeMap<String, u64>,
}

fn aad(id: &str) -> Vec<u8> {
    format!("{TAG}|{id}").into_bytes()
}

impl Store {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn put(&mut self, key: &[u8], id: &str, plaintext: &[u8], now: u64) -> Result<(), String> {
        let mut n = [0u8; 12];
        OsRng.fill_bytes(&mut n);
        let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;
        let ct = cipher
            .encrypt(
                Nonce::from_slice(&n),
                Payload {
                    msg: plaintext,
                    aad: &aad(id),
                },
            )
            .map_err(|_| "αποτυχία κρυπτογράφησης εγγραφής".to_string())?;
        self.records.insert(
            id.to_string(),
            Record {
                nonce: B64.encode(n),
                ct: B64.encode(ct),
                at: now,
            },
        );
        self.tombstones.remove(id);
        Ok(())
    }

    pub fn get(&self, key: &[u8], id: &str) -> Result<Vec<u8>, String> {
        let r = self
            .records
            .get(id)
            .ok_or_else(|| "δεν υπάρχει εγγραφή".to_string())?;
        let n = B64.decode(&r.nonce).map_err(|e| e.to_string())?;
        if n.len() != 12 {
            return Err("κακό nonce".to_string());
        }
        let ct = B64.decode(&r.ct).map_err(|e| e.to_string())?;
        let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;
        cipher
            .decrypt(
                Nonce::from_slice(&n),
                Payload {
                    msg: &ct,
                    aad: &aad(id),
                },
            )
            .map_err(|_| "μη έγκυρη εγγραφή".to_string())
    }

    pub fn delete(&mut self, id: &str, now: u64) -> bool {
        let removed = self.records.remove(id).is_some();
        self.tombstones.entry(id.to_string()).or_insert(now);
        removed
    }

    pub fn ids(&self) -> Vec<String> {
        self.records.keys().cloned().collect()
    }

    pub fn len(&self) -> usize {
        self.records.len()
    }

    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    pub fn wipe(&mut self) {
        self.records.clear();
        self.tombstones.clear();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn roundtrip_and_list() {
        let k = [5u8; 32];
        let mut s = Store::new();
        s.put(&k, "a", b"ena", 1).unwrap();
        s.put(&k, "b", b"dyo", 2).unwrap();
        assert_eq!(s.get(&k, "a").unwrap(), b"ena".to_vec());
        assert_eq!(s.ids(), vec!["a".to_string(), "b".to_string()]);
        assert_eq!(s.len(), 2);
    }

    #[test]
    fn wrong_key_rejected() {
        let mut s = Store::new();
        s.put(&[1u8; 32], "a", b"x", 0).unwrap();
        assert!(s.get(&[2u8; 32], "a").is_err());
    }

    #[test]
    fn swapped_record_rejected() {
        let k = [9u8; 32];
        let mut s = Store::new();
        s.put(&k, "a", b"x", 0).unwrap();
        s.put(&k, "b", b"y", 0).unwrap();
        let ra = s.records.get("a").unwrap().clone();
        s.records.insert("b".to_string(), ra);
        assert!(s.get(&k, "b").is_err());
    }

    #[test]
    fn delete_leaves_tombstone_and_wipe_clears() {
        let k = [3u8; 32];
        let mut s = Store::new();
        s.put(&k, "a", b"x", 0).unwrap();
        assert!(s.delete("a", 7));
        assert!(!s.delete("a", 8));
        assert_eq!(s.tombstones.get("a"), Some(&7));
        assert!(s.is_empty());
        s.wipe();
        assert!(s.tombstones.is_empty());
    }

    #[test]
    fn put_clears_tombstone() {
        let k = [4u8; 32];
        let mut s = Store::new();
        s.put(&k, "a", b"x", 1).unwrap();
        s.delete("a", 2);
        assert!(s.tombstones.contains_key("a"));
        s.put(&k, "a", b"y", 3).unwrap();
        assert!(!s.tombstones.contains_key("a"));
        assert_eq!(s.get(&k, "a").unwrap(), b"y".to_vec());
    }

    #[test]
    fn delete_unknown_id_keeps_first_stamp() {
        let mut s = Store::new();
        assert!(!s.delete("ghost", 5));
        assert!(!s.delete("ghost", 9));
        assert_eq!(s.tombstones.get("ghost"), Some(&5));
    }
}
