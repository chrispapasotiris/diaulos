#![cfg(target_arch = "wasm32")]
//! Γέφυρα προς τη διεπαφή. Λεπτή επιφάνεια: η λογική μένει στον πυρήνα.
//! Είσοδος και έξοδος σε hex ώστε να μη διαχειριζόμαστε μνήμη από τη JavaScript.

use wasm_bindgen::prelude::*;

/// Χωρίς αυτό κάθε panic στον περιηγητή φαίνεται μόνο ως «unreachable executed».
#[wasm_bindgen(start)]
pub fn core_start() {
    console_error_panic_hook::set_once();
}

fn hex_in(s: &str) -> Result<Vec<u8>, String> {
    if s.len() % 2 != 0 {
        return Err("περιττό μήκος hex".to_string());
    }
    let mut out = Vec::with_capacity(s.len() / 2);
    let b = s.as_bytes();
    for i in (0..b.len()).step_by(2) {
        let pair = std::str::from_utf8(&b[i..i + 2]).map_err(|e| e.to_string())?;
        out.push(u8::from_str_radix(pair, 16).map_err(|_| "κακό hex".to_string())?);
    }
    Ok(out)
}

fn hex_out(bytes: &[u8]) -> String {
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        s.push_str(&format!("{b:02x}"));
    }
    s
}

fn err(e: String) -> JsValue {
    JsValue::from_str(&e)
}

#[wasm_bindgen]
pub fn core_identity() -> Result<String, JsValue> {
    let id = crate::identity::generate().map_err(err)?;
    serde_json::to_string(&id).map_err(|e| err(e.to_string()))
}

#[wasm_bindgen]
pub fn core_fingerprint(vk: &str) -> Result<String, JsValue> {
    crate::identity::fingerprint(vk).map_err(err)
}

#[wasm_bindgen]
pub fn core_scrub_jpeg(hex: &str) -> Result<String, JsValue> {
    let raw = hex_in(hex).map_err(err)?;
    let clean = crate::media::scrub_jpeg(&raw).map_err(err)?;
    Ok(hex_out(&clean))
}

/// Μέτρηση κόστους Argon2id με ρητές παραμέτρους, ώστε η επιλογή να γίνεται
/// με αριθμούς και όχι με υπόθεση για την ταχύτητα του wasm.
#[wasm_bindgen]
pub fn core_argon2_hex(
    pass: &str,
    salt_hex: &str,
    m_kib: u32,
    t: u32,
    p: u32,
) -> Result<String, JsValue> {
    use argon2::{Algorithm, Argon2, Params, PasswordHasher, Version};
    let salt = hex_in(salt_hex).map_err(err)?;
    let params = Params::new(m_kib, t, p, Some(32)).map_err(|e| err(e.to_string()))?;
    let a = Argon2::new(Algorithm::Argon2id, Version::V0x13, params);
    let mut out = [0u8; 32];
    a.hash_password_into(pass.as_bytes(), &salt, &mut out)
        .map_err(|e| err(e.to_string()))?;
    Ok(hex_out(&out))
}
