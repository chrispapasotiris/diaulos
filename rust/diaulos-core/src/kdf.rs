//! HKDF-SHA256 με ρητό info. Κάθε χρήση έχει δική της ετικέτα,
//! ώστε κλειδιά διαφορετικών σκοπών να μην συμπίπτουν ποτέ.

use hkdf::Hkdf;
use sha2::Sha256;

pub const INFO_SESSION: &[u8] = b"DIAULOS-SESSION-v1";
pub const INFO_RECOVERY: &[u8] = b"DIAULOS-RECOVERY-v1";
pub const INFO_ALARM: &[u8] = b"DIAULOS-ALARM-v1";

pub fn derive(ikm: &[u8], salt: &[u8], info: &[u8], out: &mut [u8]) -> Result<(), String> {
    let okm = Hkdf::<Sha256>::new(Some(salt), ikm);
    okm.expand(info, out)
        .map_err(|_| "κακό μήκος εξαγωγής".to_string())
}

pub fn derive32(ikm: &[u8], salt: &[u8], info: &[u8]) -> Result<[u8; 32], String> {
    let mut out = [0u8; 32];
    derive(ikm, salt, info, &mut out)?;
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deterministic() {
        let a = derive32(b"secret", b"salt", INFO_SESSION).unwrap();
        let b = derive32(b"secret", b"salt", INFO_SESSION).unwrap();
        assert_eq!(a, b);
    }

    #[test]
    fn info_separates() {
        let a = derive32(b"secret", b"salt", INFO_SESSION).unwrap();
        let b = derive32(b"secret", b"salt", INFO_RECOVERY).unwrap();
        assert_ne!(a, b);
    }

    #[test]
    fn salt_separates() {
        let a = derive32(b"secret", b"salt1", INFO_SESSION).unwrap();
        let b = derive32(b"secret", b"salt2", INFO_SESSION).unwrap();
        assert_ne!(a, b);
    }

    #[test]
    fn rejects_absurd_length() {
        let mut big = vec![0u8; 255 * 32 + 1];
        assert!(derive(b"secret", b"salt", INFO_SESSION, &mut big).is_err());
    }
}
