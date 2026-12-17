//! Post-quantum συμφωνία κλειδιού: ML-KEM-768 + X25519.
//!
//! Ο combiner είναι X-Wing σε ΣΧΗΜΑ: SHA3-256 πάνω σε ετικέτα, τα δύο μυστικά,
//! το ciphertext και τα δύο δημόσια κλειδιά, κάθε ένα με πρόθεμα μήκους ώστε
//! η συνένωση να μην είναι αμφίσημη. ΔΕΝ είναι wire-compatible με το X-Wing.
//!
//! Το X25519 αποτέλεσμα ελέγχεται για μηδέν: σημεία χαμηλής τάξης δίνουν
//! γνωστό κοινό μυστικό και πρέπει να απορρίπτονται.

use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use ml_dsa::{
    Generate, KeyExport, KeyInit, Keypair, MlDsa65, Signature, SignatureEncoding, Signer,
    SigningKey, Verifier, VerifyingKey,
};
use ml_kem::{
    kem::{Decapsulate, Encapsulate},
    Kem, MlKem768, TryKeyInit,
};
use sha3::{Digest, Sha3_256};
use x25519_dalek::{PublicKey, StaticSecret};

pub const HYBRID_LABEL: &[u8] = b"DIAULOS-HYBRID-v1";

fn b64e(b: &[u8]) -> String {
    B64.encode(b)
}
fn b64d(s: &str) -> Result<Vec<u8>, String> {
    B64.decode(s).map_err(|e| e.to_string())
}

pub fn kem_keygen() -> Result<String, String> {
    let (dk, ek) = MlKem768::generate_keypair();
    Ok(serde_json::json!({
        "ek": b64e(ek.to_bytes().as_slice()),
        "dk": b64e(dk.to_bytes().as_slice())
    })
    .to_string())
}

pub fn kem_encaps(ek_b64: &str) -> Result<String, String> {
    let bytes = b64d(ek_b64)?;
    let ek = ml_kem::EncapsulationKey768::new_from_slice(&bytes).map_err(|e| e.to_string())?;
    let (ct, ss) = ek.encapsulate();
    Ok(serde_json::json!({
        "ct": b64e(ct.as_slice()),
        "ss": b64e(ss.as_slice())
    })
    .to_string())
}

pub fn kem_decaps(dk_b64: &str, ct_b64: &str) -> Result<String, String> {
    let seed = b64d(dk_b64)?;
    let seed = ml_kem::Seed::try_from(seed.as_slice()).map_err(|e| e.to_string())?;
    let dk = ml_kem::DecapsulationKey768::from_seed(seed);
    let ct = b64d(ct_b64)?;
    let ct = ml_kem::ml_kem_768::Ciphertext::try_from(ct.as_slice()).map_err(|e| e.to_string())?;
    let ss = dk.decapsulate(&ct);
    Ok(b64e(ss.as_slice()))
}

pub fn x_keygen() -> Result<String, String> {
    let sk = StaticSecret::random_from_rng(rand_core::OsRng);
    let pk = PublicKey::from(&sk);
    Ok(serde_json::json!({
        "sk": b64e(sk.as_bytes()),
        "pk": b64e(pk.as_bytes())
    })
    .to_string())
}

pub fn x_dh(sk_b64: &str, pk_b64: &str) -> Result<String, String> {
    let sk_b = b64d(sk_b64)?;
    let sk_arr: [u8; 32] = sk_b.try_into().map_err(|_| "λάθος μήκος sk".to_string())?;
    let sk = StaticSecret::from(sk_arr);
    let pk_b = b64d(pk_b64)?;
    let pk_arr: [u8; 32] = pk_b.try_into().map_err(|_| "λάθος μήκος pk".to_string())?;
    let shared = sk.diffie_hellman(&PublicKey::from(pk_arr));
    if shared.as_bytes().iter().all(|b| *b == 0) {
        return Err("μη συνεισφέρον δημόσιο κλειδί".to_string());
    }
    Ok(b64e(shared.as_bytes()))
}

fn feed(h: &mut Sha3_256, part: &[u8]) {
    h.update((part.len() as u32).to_be_bytes());
    h.update(part);
}

/// Σειρά δέσμευσης: ετικέτα, ML-KEM μυστικό, X25519 μυστικό,
/// X25519 ciphertext, X25519 δημόσιο κλειδί, ML-KEM encapsulation key.
pub fn combine(ss_m: &[u8], ss_x: &[u8], ct_x: &[u8], pk_x: &[u8], ek_m: &[u8]) -> [u8; 32] {
    let mut h = Sha3_256::new();
    feed(&mut h, HYBRID_LABEL);
    feed(&mut h, ss_m);
    feed(&mut h, ss_x);
    feed(&mut h, ct_x);
    feed(&mut h, pk_x);
    feed(&mut h, ek_m);
    let out = h.finalize();
    let mut key = [0u8; 32];
    key.copy_from_slice(&out);
    key
}

pub fn dsa_keygen() -> Result<String, String> {
    let sk = SigningKey::<MlDsa65>::generate();
    let vk = sk.verifying_key();
    Ok(serde_json::json!({
        "sk": b64e(sk.to_bytes().as_slice()),
        "vk": b64e(vk.to_bytes().as_slice())
    })
    .to_string())
}

pub fn dsa_sign(sk_b64: &str, msg: &[u8]) -> Result<String, String> {
    let b = b64d(sk_b64)?;
    let sk = SigningKey::<MlDsa65>::new_from_slice(&b).map_err(|e| e.to_string())?;
    Ok(b64e(sk.sign(msg).to_bytes().as_slice()))
}

pub fn dsa_verify(vk_b64: &str, msg: &[u8], sig_b64: &str) -> bool {
    let Ok(vb) = b64d(vk_b64) else { return false };
    let Ok(vk) = VerifyingKey::<MlDsa65>::new_from_slice(&vb) else {
        return false;
    };
    let Ok(sb) = b64d(sig_b64) else { return false };
    let Ok(enc) = ml_dsa::EncodedSignature::<MlDsa65>::try_from(sb.as_slice()) else {
        return false;
    };
    let Some(sig) = Signature::<MlDsa65>::decode(&enc) else {
        return false;
    };
    vk.verify(msg, &sig).is_ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn kem_roundtrip() {
        let kp: serde_json::Value = serde_json::from_str(&kem_keygen().unwrap()).unwrap();
        let enc: serde_json::Value =
            serde_json::from_str(&kem_encaps(kp["ek"].as_str().unwrap()).unwrap()).unwrap();
        let ss = kem_decaps(kp["dk"].as_str().unwrap(), enc["ct"].as_str().unwrap()).unwrap();
        assert_eq!(ss, enc["ss"].as_str().unwrap());
    }

    #[test]
    fn x25519_agrees() {
        let a: serde_json::Value = serde_json::from_str(&x_keygen().unwrap()).unwrap();
        let b: serde_json::Value = serde_json::from_str(&x_keygen().unwrap()).unwrap();
        let ab = x_dh(a["sk"].as_str().unwrap(), b["pk"].as_str().unwrap()).unwrap();
        let ba = x_dh(b["sk"].as_str().unwrap(), a["pk"].as_str().unwrap()).unwrap();
        assert_eq!(ab, ba);
    }

    #[test]
    fn low_order_point_rejected() {
        let a: serde_json::Value = serde_json::from_str(&x_keygen().unwrap()).unwrap();
        let zero = B64.encode([0u8; 32]);
        assert!(x_dh(a["sk"].as_str().unwrap(), &zero).is_err());
    }

    #[test]
    fn combine_binds_every_input() {
        let base = combine(&[1u8; 32], &[2u8; 32], &[3u8; 32], &[4u8; 32], &[5u8; 16]);
        assert_ne!(
            base,
            combine(&[9u8; 32], &[2u8; 32], &[3u8; 32], &[4u8; 32], &[5u8; 16])
        );
        assert_ne!(
            base,
            combine(&[1u8; 32], &[9u8; 32], &[3u8; 32], &[4u8; 32], &[5u8; 16])
        );
        assert_ne!(
            base,
            combine(&[1u8; 32], &[2u8; 32], &[9u8; 32], &[4u8; 32], &[5u8; 16])
        );
        assert_ne!(
            base,
            combine(&[1u8; 32], &[2u8; 32], &[3u8; 32], &[9u8; 32], &[5u8; 16])
        );
        assert_ne!(
            base,
            combine(&[1u8; 32], &[2u8; 32], &[3u8; 32], &[4u8; 32], &[9u8; 16])
        );
    }

    #[test]
    fn combine_is_unambiguous() {
        let a = combine(&[1, 2], &[3], &[4], &[5], &[6]);
        let b = combine(&[1], &[2, 3], &[4], &[5], &[6]);
        assert_ne!(a, b);
    }

    #[test]
    fn combine_order_matters() {
        let a = combine(&[1u8; 32], &[2u8; 32], &[3u8; 32], &[4u8; 32], &[5u8; 16]);
        let b = combine(&[2u8; 32], &[1u8; 32], &[3u8; 32], &[4u8; 32], &[5u8; 16]);
        assert_ne!(a, b);
    }

    #[test]
    fn dsa_sign_verify_tamper() {
        let kp: serde_json::Value = serde_json::from_str(&dsa_keygen().unwrap()).unwrap();
        let sk = kp["sk"].as_str().unwrap();
        let vk = kp["vk"].as_str().unwrap();
        let sig = dsa_sign(sk, b"diaulos statement").unwrap();
        assert!(dsa_verify(vk, b"diaulos statement", &sig));
        assert!(!dsa_verify(vk, b"diaulos statement!", &sig));
    }
}
