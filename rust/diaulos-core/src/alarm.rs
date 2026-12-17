//! Κλειδί συναγερμού: ξεχωριστό από την ταυτότητα, επιβιώνει του crypto-erase.
//! Υπογράφει μόνο "είμαι η συσκευή Χ, εκλάπην". Δεν αποκρυπτογραφεί τίποτα.
//!
//! Το token περιστρέφεται ανά εποχή ώστε τρίτοι να μη συσχετίζουν εκπομπές.
//! Μέγεθος 16 bytes, χωρά σε BLE advertisement μαζί με μετρητή και κεφαλίδα.

use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use hmac::{Hmac, Mac};
use rand::rngs::OsRng;
use rand::RngCore;
use sha2::Sha256;

pub const TOKEN_LEN: usize = 16;
const LABEL: &[u8] = b"DIAULOS-ALARM-TOKEN-v1";

type HmacSha256 = Hmac<Sha256>;

pub fn keygen() -> String {
    let mut k = [0u8; 32];
    OsRng.fill_bytes(&mut k);
    B64.encode(k)
}

pub fn token(key_b64: &str, epoch: u64) -> Result<String, String> {
    let k = B64.decode(key_b64).map_err(|e| e.to_string())?;
    let mut mac = HmacSha256::new_from_slice(&k).map_err(|e| e.to_string())?;
    mac.update(LABEL);
    mac.update(&epoch.to_be_bytes());
    let out = mac.finalize().into_bytes();
    let mut hex = String::new();
    for b in &out[..TOKEN_LEN] {
        hex.push_str(&format!("{b:02x}"));
    }
    Ok(hex)
}

pub fn verify(key_b64: &str, token_hex: &str, now_epoch: u64, window: u64) -> bool {
    if token_hex.len() != TOKEN_LEN * 2 {
        return false;
    }
    let start = now_epoch.saturating_sub(window);
    let end = now_epoch.saturating_add(window);
    for e in start..=end {
        if let Ok(t) = token(key_b64, e) {
            if t == token_hex {
                return true;
            }
        }
    }
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn token_shape() {
        let k = keygen();
        let t = token(&k, 7).unwrap();
        assert_eq!(t.len(), 32);
    }

    #[test]
    fn epochs_differ() {
        let k = keygen();
        assert_ne!(token(&k, 7).unwrap(), token(&k, 8).unwrap());
    }

    #[test]
    fn keys_differ() {
        assert_ne!(token(&keygen(), 7).unwrap(), token(&keygen(), 7).unwrap());
    }

    #[test]
    fn window_accepts_near_rejects_far() {
        let k = keygen();
        let t = token(&k, 100).unwrap();
        assert!(verify(&k, &t, 102, 2));
        assert!(!verify(&k, &t, 103, 2));
    }

    #[test]
    fn foreign_key_rejected() {
        let k = keygen();
        let t = token(&k, 5).unwrap();
        assert!(!verify(&keygen(), &t, 5, 2));
    }

    #[test]
    fn malformed_token_rejected() {
        let k = keygen();
        assert!(!verify(&k, "zz", 5, 2));
    }
}
