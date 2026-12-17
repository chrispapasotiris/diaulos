//! Ρίζα εμπιστοσύνης ενημερώσεων: το manifest υπογράφεται με ML-DSA-65.
//! Χωρίς έγκυρη υπογραφή δεν υπάρχει εγκατάσταση, και δεν επιτρέπεται
//! επιστροφή σε παλαιότερη έκδοση.

use crate::pq;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

#[derive(Serialize, Deserialize)]
pub struct Manifest {
    pub version: String,
    pub sha256: String,
    pub sig: String,
}

pub fn digest(bytes: &[u8]) -> String {
    let mut h = Sha256::new();
    h.update(bytes);
    let out = h.finalize();
    let mut s = String::new();
    for b in out {
        s.push_str(&format!("{b:02x}"));
    }
    s
}

fn statement(version: &str, sha: &str) -> Vec<u8> {
    format!("DIAULOS-UPDATE-v1|{version}|{sha}").into_bytes()
}

pub fn sign(sk_b64: &str, version: &str, sha: &str) -> Result<String, String> {
    let sig = pq::dsa_sign(sk_b64, &statement(version, sha))?;
    let m = Manifest {
        version: version.to_string(),
        sha256: sha.to_string(),
        sig,
    };
    serde_json::to_string(&m).map_err(|e| e.to_string())
}

pub fn parse_version(v: &str) -> Option<(u64, u64, u64)> {
    let mut it = v.split('.');
    let a = it.next()?.parse().ok()?;
    let b = it.next()?.parse().ok()?;
    let c = it.next()?.parse().ok()?;
    if it.next().is_some() {
        return None;
    }
    Some((a, b, c))
}

pub fn verify(vk_b64: &str, json: &str, current: &str) -> Result<(), String> {
    let m: Manifest = serde_json::from_str(json).map_err(|e| e.to_string())?;
    if !pq::dsa_verify(vk_b64, &statement(&m.version, &m.sha256), &m.sig) {
        return Err("μη έγκυρη υπογραφή manifest".to_string());
    }
    let next = parse_version(&m.version).ok_or_else(|| "κακή έκδοση".to_string())?;
    let now = parse_version(current).ok_or_else(|| "κακή τρέχουσα έκδοση".to_string())?;
    if next <= now {
        return Err("απορρίπτεται υποβάθμιση έκδοσης".to_string());
    }
    Ok(())
}

/// Επαληθεύει υπογραφή, σειρά έκδοσης ΚΑΙ τα πραγματικά bytes του αρχείου.
/// Χωρίς αυτή τη συνάρτηση ο καλών μπορεί να επαληθεύσει manifest και να
/// εγκαταστήσει άλλα bytes.
pub fn verify_artifact(
    vk_b64: &str,
    json: &str,
    current: &str,
    bytes: &[u8],
) -> Result<Manifest, String> {
    verify(vk_b64, json, current)?;
    let m: Manifest = serde_json::from_str(json).map_err(|e| e.to_string())?;
    if digest(bytes) != m.sha256 {
        return Err("το αρχείο δεν ταιριάζει με το manifest".to_string());
    }
    Ok(m)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn keys() -> (String, String) {
        let raw = pq::dsa_keygen().unwrap();
        let v: serde_json::Value = serde_json::from_str(&raw).unwrap();
        (
            v["sk"].as_str().unwrap().to_string(),
            v["vk"].as_str().unwrap().to_string(),
        )
    }

    #[test]
    fn sign_and_verify() {
        let (sk, vk) = keys();
        let sha = digest(b"apk bytes");
        let m = sign(&sk, "0.2.0", &sha).unwrap();
        assert!(verify(&vk, &m, "0.1.0").is_ok());
    }

    #[test]
    fn downgrade_rejected() {
        let (sk, vk) = keys();
        let m = sign(&sk, "0.1.0", &digest(b"x")).unwrap();
        assert!(verify(&vk, &m, "0.2.0").is_err());
    }

    #[test]
    fn tampered_digest_rejected() {
        let (sk, vk) = keys();
        let m = sign(&sk, "0.2.0", &digest(b"x")).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&m).unwrap();
        v["sha256"] = serde_json::json!(digest(b"y"));
        assert!(verify(&vk, &v.to_string(), "0.1.0").is_err());
    }

    #[test]
    fn foreign_key_rejected() {
        let (sk, _vk) = keys();
        let (_sk2, vk2) = keys();
        let m = sign(&sk, "0.2.0", &digest(b"x")).unwrap();
        assert!(verify(&vk2, &m, "0.1.0").is_err());
    }

    #[test]
    fn artifact_must_match_digest() {
        let (sk, vk) = keys();
        let bytes = b"apk bytes";
        let m = sign(&sk, "0.2.0", &digest(bytes)).unwrap();
        assert!(verify_artifact(&vk, &m, "0.1.0", bytes).is_ok());
        assert!(verify_artifact(&vk, &m, "0.1.0", b"other bytes").is_err());
    }
}
