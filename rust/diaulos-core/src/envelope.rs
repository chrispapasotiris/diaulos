//! Φάκελος αντιγράφου και ανάκτησης: Argon2id + AES-256-GCM.
//! Το tag του GCM καλύπτει την ακεραιότητα. Οι παράμετροι του KDF γράφονται
//! στην κεφαλίδα και δεσμεύονται στο AAD.
//!
//! Το άνοιγμα με κατώφλι απορρίπτει φακέλους με ασθενέστερο κόστος από το
//! ζητούμενο, ώστε ένα κατασκευασμένο αρχείο να μην υποβαθμίζει σιωπηλά
//! την προστασία. Το open_prod επιβάλλει το κόστος παραγωγής.

use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use argon2::{Algorithm, Argon2, Params, Version};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use rand::rngs::OsRng;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use zeroize::Zeroizing;

#[derive(Clone, Copy)]
pub struct Cost {
    pub m_kib: u32,
    pub t: u32,
    pub p: u32,
}

pub const STRONG: Cost = Cost {
    m_kib: 65_536,
    t: 3,
    p: 1,
};
pub const TEST: Cost = Cost {
    m_kib: 256,
    t: 1,
    p: 1,
};

const SALT_LEN: usize = 16;
const NONCE_LEN: usize = 12;

#[derive(Serialize, Deserialize)]
pub struct Envelope {
    pub v: u8,
    pub kdf: String,
    pub m: u32,
    pub t: u32,
    pub p: u32,
    pub salt: String,
    pub nonce: String,
    pub ct: String,
}

fn aad(m: u32, t: u32, p: u32) -> Vec<u8> {
    format!("DIAULOS-ENV-v1|argon2id|{m}|{t}|{p}").into_bytes()
}

fn derive(pass: &str, salt: &[u8], m: u32, t: u32, p: u32) -> Result<Zeroizing<[u8; 32]>, String> {
    let params = Params::new(m, t, p, Some(32)).map_err(|e| e.to_string())?;
    let ctx = Argon2::new(Algorithm::Argon2id, Version::V0x13, params);
    let mut key = Zeroizing::new([0u8; 32]);
    ctx.hash_password_into(pass.as_bytes(), salt, &mut key[..])
        .map_err(|e| e.to_string())?;
    Ok(key)
}

pub fn seal_with(pass: &str, plaintext: &[u8], cost: Cost) -> Result<String, String> {
    let mut salt = [0u8; SALT_LEN];
    let mut nonce = [0u8; NONCE_LEN];
    OsRng.fill_bytes(&mut salt);
    OsRng.fill_bytes(&mut nonce);
    let key = derive(pass, &salt, cost.m_kib, cost.t, cost.p)?;
    let cipher = Aes256Gcm::new_from_slice(&key[..]).map_err(|e| e.to_string())?;
    let header = aad(cost.m_kib, cost.t, cost.p);
    let ct = cipher
        .encrypt(
            Nonce::from_slice(&nonce),
            Payload {
                msg: plaintext,
                aad: &header,
            },
        )
        .map_err(|_| "αποτυχία κρυπτογράφησης".to_string())?;
    let env = Envelope {
        v: 1,
        kdf: "argon2id".to_string(),
        m: cost.m_kib,
        t: cost.t,
        p: cost.p,
        salt: B64.encode(salt),
        nonce: B64.encode(nonce),
        ct: B64.encode(ct),
    };
    serde_json::to_string(&env).map_err(|e| e.to_string())
}

pub fn seal(pass: &str, plaintext: &[u8]) -> Result<String, String> {
    seal_with(pass, plaintext, STRONG)
}

pub fn open_with_min(pass: &str, json: &str, min_m_kib: u32) -> Result<Vec<u8>, String> {
    let env: Envelope = serde_json::from_str(json).map_err(|e| e.to_string())?;
    if env.v != 1 || env.kdf != "argon2id" {
        return Err("μη υποστηριζόμενος φάκελος".to_string());
    }
    if env.m < min_m_kib {
        return Err("ασθενέστερο κόστος KDF από το απαιτούμενο".to_string());
    }
    if env.t == 0 || env.p == 0 || env.p > 16 {
        return Err("μη αποδεκτές παράμετροι KDF".to_string());
    }
    let salt = B64.decode(&env.salt).map_err(|e| e.to_string())?;
    let nonce = B64.decode(&env.nonce).map_err(|e| e.to_string())?;
    let ct = B64.decode(&env.ct).map_err(|e| e.to_string())?;
    if salt.len() != SALT_LEN || nonce.len() != NONCE_LEN {
        return Err("κακή κεφαλίδα φακέλου".to_string());
    }
    let key = derive(pass, &salt, env.m, env.t, env.p)?;
    let cipher = Aes256Gcm::new_from_slice(&key[..]).map_err(|e| e.to_string())?;
    let header = aad(env.m, env.t, env.p);
    cipher
        .decrypt(
            Nonce::from_slice(&nonce),
            Payload {
                msg: &ct,
                aad: &header,
            },
        )
        .map_err(|_| "λάθος passphrase ή αλλοιωμένος φάκελος".to_string())
}

/// Χωρίς κατώφλι. Μόνο για δοκιμές και για ανάγνωση παλαιών αντιγράφων.
pub fn open(pass: &str, json: &str) -> Result<Vec<u8>, String> {
    open_with_min(pass, json, 0)
}

/// Επιβάλλει το κόστος παραγωγής. Αυτό χρησιμοποιεί η εφαρμογή.
pub fn open_prod(pass: &str, json: &str) -> Result<Vec<u8>, String> {
    open_with_min(pass, json, STRONG.m_kib)
}

#[cfg(test)]
mod tests {
    use super::*;

    const PASS: &str = "έξι λέξεις για δοκιμή φακέλου";
    const DATA: &[u8] = b"secret payload";

    #[test]
    fn production_cost_is_strong() {
        assert_eq!(STRONG.m_kib, 65_536);
        assert_eq!(STRONG.t, 3);
        assert_eq!(STRONG.p, 1);
    }

    #[test]
    fn roundtrip() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        assert_eq!(open(PASS, &env).unwrap(), DATA.to_vec());
    }

    #[test]
    fn floor_rejects_weak_envelope() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        assert!(open_prod(PASS, &env).is_err());
        assert!(open_with_min(PASS, &env, 1024).is_err());
        assert!(open_with_min(PASS, &env, 256).is_ok());
    }

    #[test]
    fn utf8_payload() {
        let greek = "μυστικό φορτίο".as_bytes();
        let env = seal_with(PASS, greek, TEST).unwrap();
        assert_eq!(open(PASS, &env).unwrap(), greek.to_vec());
    }

    #[test]
    fn wrong_pass() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        assert!(open("άλλο", &env).is_err());
    }

    #[test]
    fn kdf_downgrade_rejected() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&env).unwrap();
        v["m"] = serde_json::json!(8);
        assert!(open(PASS, &v.to_string()).is_err());
    }

    #[test]
    fn zero_params_rejected() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&env).unwrap();
        v["t"] = serde_json::json!(0);
        assert!(open(PASS, &v.to_string()).is_err());
    }

    #[test]
    fn tampered_ct_rejected() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&env).unwrap();
        let mut raw = B64.decode(v["ct"].as_str().unwrap()).unwrap();
        raw[0] ^= 1;
        v["ct"] = serde_json::json!(B64.encode(raw));
        assert!(open(PASS, &v.to_string()).is_err());
    }

    #[test]
    fn truncated_rejected() {
        let env = seal_with(PASS, DATA, TEST).unwrap();
        assert!(open(PASS, &env[..env.len() / 2]).is_err());
    }

    #[test]
    fn strong_envelope_opens_with_prod_floor() {
        let env = seal(PASS, DATA).unwrap();
        assert_eq!(open_prod(PASS, &env).unwrap(), DATA.to_vec());
    }
}
