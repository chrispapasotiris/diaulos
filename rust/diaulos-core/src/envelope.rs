//! Φάκελος αντιγράφου και ανάκτησης: Argon2id + AES-256-GCM.
//! Το tag του GCM καλύπτει την ακεραιότητα, άρα δεν προστίθεται ξεχωριστό checksum.
//! Οι παράμετροι του KDF δεσμεύονται στο AAD, οπότε δεν υποβαθμίζονται σιωπηλά.

use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use argon2::{Algorithm, Argon2, Params, Version};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use rand::rngs::OsRng;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use zeroize::Zeroizing;

pub const M_KIB: u32 = 65_536;
pub const T_COST: u32 = 3;
pub const P_COST: u32 = 1;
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

pub fn seal(pass: &str, plaintext: &[u8]) -> Result<String, String> {
    let mut salt = [0u8; SALT_LEN];
    let mut nonce = [0u8; NONCE_LEN];
    OsRng.fill_bytes(&mut salt);
    OsRng.fill_bytes(&mut nonce);
    let key = derive(pass, &salt, M_KIB, T_COST, P_COST)?;
    let cipher = Aes256Gcm::new_from_slice(&key[..]).map_err(|e| e.to_string())?;
    let header = aad(M_KIB, T_COST, P_COST);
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
        m: M_KIB,
        t: T_COST,
        p: P_COST,
        salt: B64.encode(salt),
        nonce: B64.encode(nonce),
        ct: B64.encode(ct),
    };
    serde_json::to_string(&env).map_err(|e| e.to_string())
}

pub fn open(pass: &str, json: &str) -> Result<Vec<u8>, String> {
    let env: Envelope = serde_json::from_str(json).map_err(|e| e.to_string())?;
    if env.v != 1 || env.kdf != "argon2id" {
        return Err("μη υποστηριζόμενος φάκελος".to_string());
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
        .map_err(|_| "λαθος passphrase ή αλλοιωμένος φακελος".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    const PASS: &str = "έξι λέξεις για δοκιμή φακέλου";
    const DATA: &[u8] = b"secret payload";

    #[test]
    fn roundtrip() {
        let env = seal(PASS, DATA).unwrap();
        assert_eq!(open(PASS, &env).unwrap(), DATA.to_vec());
    }

    #[test]
    fn utf8_payload() {
        let greek = "μυστικό φορτίο".as_bytes();
        let env = seal(PASS, greek).unwrap();
        assert_eq!(open(PASS, &env).unwrap(), greek.to_vec());
    }

    #[test]
    fn wrong_pass() {
        let env = seal(PASS, DATA).unwrap();
        assert!(open("άλλο", &env).is_err());
    }

    #[test]
    fn kdf_downgrade_rejected() {
        let env = seal(PASS, DATA).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&env).unwrap();
        v["m"] = serde_json::json!(8);
        assert!(open(PASS, &v.to_string()).is_err());
    }

    #[test]
    fn tampered_ct_rejected() {
        let env = seal(PASS, DATA).unwrap();
        let mut v: serde_json::Value = serde_json::from_str(&env).unwrap();
        let mut raw = B64.decode(v["ct"].as_str().unwrap()).unwrap();
        raw[0] ^= 1;
        v["ct"] = serde_json::json!(B64.encode(raw));
        assert!(open(PASS, &v.to_string()).is_err());
    }

    #[test]
    fn truncated_rejected() {
        let env = seal(PASS, DATA).unwrap();
        assert!(open(PASS, &env[..env.len() / 2]).is_err());
    }
}
