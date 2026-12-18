//! Ταυτότητα = ζεύγος κλειδιών υπογραφής ML-DSA-65.
//! Το αναγνωριστικό που μοιράζεσαι είναι το fingerprint του δημόσιου κλειδιού,
//! όχι μυστικό. Η ανάκληση παράγεται στην εγκατάσταση και μένει στο αντίγραφο,
//! ώστε χαμένη συσκευή να ακυρώνεται χωρίς διακομιστή και χωρίς email.
//!
//! Η επαλήθευση ανάκλησης δεν κρίνει μόνο την υπογραφή. Δέχεται το αναμενόμενο
//! δημόσιο κλειδί και κατώφλι εποχής, αλλιώς μια παλαιότερη έγκυρη ανάκληση
//! ξαναπαίζεται και ακυρώνει κλειδί που ήδη αντικαταστάθηκε.

use crate::pq;
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};
use sha3::{Digest, Sha3_256};

pub const REVOKE_LABEL: &str = "DIAULOS-REVOKE-v1";

#[derive(Serialize, Deserialize)]
pub struct Identity {
    pub vk: String,
    pub sk: String,
}

#[derive(Serialize, Deserialize)]
pub struct Revocation {
    pub vk: String,
    pub epoch: u64,
    pub reason: String,
    pub sig: String,
}

pub fn generate() -> Result<Identity, String> {
    let raw = pq::dsa_keygen()?;
    serde_json::from_str(&raw).map_err(|e| e.to_string())
}

pub fn fingerprint(vk_b64: &str) -> Result<String, String> {
    let vk = B64.decode(vk_b64).map_err(|e| e.to_string())?;
    if vk.is_empty() {
        return Err("κενό δημόσιο κλειδί".to_string());
    }
    let mut h = Sha3_256::new();
    h.update(b"DIAULOS-FINGERPRINT-v1");
    h.update(&vk);
    let digest = h.finalize();
    let mut groups = Vec::new();
    for chunk in digest[..16].chunks(4) {
        let mut g = String::new();
        for b in chunk {
            g.push_str(&format!("{b:02x}"));
        }
        groups.push(g);
    }
    Ok(groups.join(" "))
}

fn statement(vk: &str, epoch: u64, reason: &str) -> Vec<u8> {
    format!("{REVOKE_LABEL}|{vk}|{epoch}|{reason}").into_bytes()
}

pub fn revocation(id: &Identity, epoch: u64, reason: &str) -> Result<String, String> {
    let msg = statement(&id.vk, epoch, reason);
    let sig = pq::dsa_sign(&id.sk, &msg)?;
    let r = Revocation {
        vk: id.vk.clone(),
        epoch,
        reason: reason.to_string(),
        sig,
    };
    serde_json::to_string(&r).map_err(|e| e.to_string())
}

/// Δέχεται ανάκληση μόνο για το κλειδί που περιμένουμε και μόνο από `min_epoch`
/// και πάνω. Ο καλών περνά `τελευταία_αποδεκτή_εποχή + 1` ώστε οι επαναλήψεις
/// να απορρίπτονται. Η εποχή μηδέν δεν είναι έγκυρη.
pub fn verify_revocation(json: &str, expected_vk: &str, min_epoch: u64) -> bool {
    let Ok(r) = serde_json::from_str::<Revocation>(json) else {
        return false;
    };
    if expected_vk.is_empty() || r.vk != expected_vk {
        return false;
    }
    if r.epoch == 0 || r.epoch < min_epoch {
        return false;
    }
    let msg = statement(&r.vk, r.epoch, &r.reason);
    pq::dsa_verify(&r.vk, &msg, &r.sig)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fingerprint_shape_and_stability() {
        let id = generate().unwrap();
        let f1 = fingerprint(&id.vk).unwrap();
        let f2 = fingerprint(&id.vk).unwrap();
        assert_eq!(f1, f2);
        assert_eq!(f1.len(), 35);
        assert_eq!(f1.split(' ').count(), 4);
    }

    #[test]
    fn different_identity_different_fingerprint() {
        let a = generate().unwrap();
        let b = generate().unwrap();
        assert_ne!(fingerprint(&a.vk).unwrap(), fingerprint(&b.vk).unwrap());
    }

    #[test]
    fn revocation_verifies() {
        let id = generate().unwrap();
        let r = revocation(&id, 1, "κλοπή συσκευής").unwrap();
        assert!(verify_revocation(&r, &id.vk, 1));
    }

    #[test]
    fn replay_of_older_epoch_rejected() {
        let id = generate().unwrap();
        let old = revocation(&id, 1, "κλοπή").unwrap();
        assert!(verify_revocation(&old, &id.vk, 1));
        assert!(!verify_revocation(&old, &id.vk, 2));
    }

    #[test]
    fn newer_epoch_accepted() {
        let id = generate().unwrap();
        let r = revocation(&id, 7, "κλοπή").unwrap();
        assert!(verify_revocation(&r, &id.vk, 2));
    }

    #[test]
    fn zero_epoch_rejected() {
        let id = generate().unwrap();
        let r = revocation(&id, 0, "κλοπή").unwrap();
        assert!(!verify_revocation(&r, &id.vk, 0));
    }

    #[test]
    fn foreign_expected_key_rejected() {
        let a = generate().unwrap();
        let b = generate().unwrap();
        let r = revocation(&a, 3, "κλοπή").unwrap();
        assert!(!verify_revocation(&r, &b.vk, 1));
    }

    #[test]
    fn empty_expected_key_rejected() {
        let id = generate().unwrap();
        let r = revocation(&id, 3, "κλοπή").unwrap();
        assert!(!verify_revocation(&r, "", 1));
    }

    #[test]
    fn tampered_revocation_rejected() {
        let id = generate().unwrap();
        let r = revocation(&id, 1, "κλοπή").unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&r).unwrap();
        v["epoch"] = serde_json::json!(2);
        assert!(!verify_revocation(&v.to_string(), &id.vk, 1));
    }

    #[test]
    fn substituted_key_rejected() {
        let a = generate().unwrap();
        let b = generate().unwrap();
        let r = revocation(&a, 1, "κλοπή").unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&r).unwrap();
        v["vk"] = serde_json::json!(b.vk);
        assert!(!verify_revocation(&v.to_string(), &b.vk, 1));
    }
}
