#![cfg(target_arch = "wasm32")]
//! Γέφυρα προς τη διεπαφή. Λεπτή επιφάνεια: η λογική μένει στον πυρήνα.
//! Είσοδος και έξοδος σε hex ώστε να μη διαχειριζόμαστε μνήμη από τη JavaScript.

use wasm_bindgen::prelude::*;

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
