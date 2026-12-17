//! Φάκελος ανάκτησης: το κλειδί της βάσης τυλίγεται με passphrase.
//! Εποχή και υπόδειξη συσκευής μπαίνουν ΜΕΣΑ στο ciphertext, οπότε
//! οποιαδήποτε αλλαγή τους σπάει το tag και η εισαγωγή απορρίπτεται.

use crate::envelope::{self, Cost};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct Recovery {
    pub epoch: u64,
    pub hint: String,
    pub key: String,
}

pub fn wrap_with(
    pass: &str,
    key: &[u8],
    epoch: u64,
    hint: &str,
    cost: Cost,
) -> Result<String, String> {
    let inner = Recovery {
        epoch,
        hint: hint.to_string(),
        key: B64.encode(key),
    };
    let json = serde_json::to_string(&inner).map_err(|e| e.to_string())?;
    envelope::seal_with(pass, json.as_bytes(), cost)
}

pub fn wrap(pass: &str, key: &[u8], epoch: u64, hint: &str) -> Result<String, String> {
    wrap_with(pass, key, epoch, hint, envelope::STRONG)
}

pub fn open(pass: &str, blob: &str) -> Result<Recovery, String> {
    let raw = envelope::open(pass, blob)?;
    serde_json::from_slice(&raw).map_err(|e| e.to_string())
}

impl Recovery {
    pub fn key_bytes(&self) -> Result<Vec<u8>, String> {
        B64.decode(&self.key).map_err(|e| e.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const PASS: &str = "έξι λέξεις ανάκτησης εδώ";

    #[test]
    fn roundtrip() {
        let key = [9u8; 32];
        let blob = wrap_with(PASS, &key, 4, "pixel-8", envelope::TEST).unwrap();
        let r = open(PASS, &blob).unwrap();
        assert_eq!(r.epoch, 4);
        assert_eq!(r.hint, "pixel-8");
        assert_eq!(r.key_bytes().unwrap(), key.to_vec());
    }

    #[test]
    fn wrong_pass_rejected() {
        let blob = wrap_with(PASS, &[1u8; 32], 1, "s", envelope::TEST).unwrap();
        assert!(open("άλλο", &blob).is_err());
    }

    #[test]
    fn tampered_blob_rejected() {
        let blob = wrap_with(PASS, &[1u8; 32], 1, "s", envelope::TEST).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&blob).unwrap();
        let mut raw = B64.decode(v["ct"].as_str().unwrap()).unwrap();
        raw[3] ^= 0x40;
        v["ct"] = serde_json::json!(B64.encode(raw));
        assert!(open(PASS, &v.to_string()).is_err());
    }
}
