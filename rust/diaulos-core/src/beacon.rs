//! Πλαίσιο συναγερμού 22 bytes: 2 μαγικά, 4 εποχή, 16 token.
//! Χωρά σε legacy BLE advertisement. Η υπογραφή δεν χωρά, οπότε
//! σπάει σε θραύσματα 20 bytes με κεφαλίδα αρίθμησης.

pub const LEN: usize = 22;
pub const CHUNK: usize = 20;
const MAGIC: [u8; 2] = [0xD1, 0xA1];

pub fn build(token_hex: &str, epoch: u64) -> Result<[u8; LEN], String> {
    if token_hex.len() != 32 {
        return Err("το token πρέπει να είναι 16 bytes σε hex".to_string());
    }
    let mut out = [0u8; LEN];
    out[..2].copy_from_slice(&MAGIC);
    out[2..6].copy_from_slice(&(epoch as u32).to_be_bytes());
    for i in 0..16 {
        let byte = u8::from_str_radix(&token_hex[i * 2..i * 2 + 2], 16)
            .map_err(|_| "κακό hex στο token".to_string())?;
        out[6 + i] = byte;
    }
    Ok(out)
}

pub fn parse(bytes: &[u8]) -> Result<(u64, String), String> {
    if bytes.len() != LEN {
        return Err("κακό μέγεθος πλαισίου".to_string());
    }
    if bytes[..2] != MAGIC {
        return Err("άγνωστο πλαίσιο".to_string());
    }
    let epoch = u32::from_be_bytes(bytes[2..6].try_into().unwrap()) as u64;
    let mut hex = String::new();
    for b in &bytes[6..] {
        hex.push_str(&format!("{b:02x}"));
    }
    Ok((epoch, hex))
}

pub fn fragments(sig: &[u8]) -> Result<Vec<[u8; LEN]>, String> {
    if sig.is_empty() || sig.len() > CHUNK * 255 {
        return Err("μη υποστηριζόμενο μήκος υπογραφής".to_string());
    }
    let total = sig.len().div_ceil(CHUNK);
    let mut out = Vec::with_capacity(total);
    for (i, part) in sig.chunks(CHUNK).enumerate() {
        let mut f = [0u8; LEN];
        f[0] = i as u8;
        f[1] = total as u8;
        f[2..2 + part.len()].copy_from_slice(part);
        out.push(f);
    }
    Ok(out)
}

pub fn join(parts: &[[u8; LEN]]) -> Result<Vec<u8>, String> {
    if parts.is_empty() {
        return Err("κανένα θραύσμα".to_string());
    }
    let total = parts[0][1] as usize;
    if total == 0 || parts.len() != total {
        return Err("ασυνεπές πλήθος θραυσμάτων".to_string());
    }
    let mut out = Vec::new();
    for (i, p) in parts.iter().enumerate() {
        if p[0] as usize != i || p[1] as usize != total {
            return Err("κακή κεφαλίδα θραύσματος".to_string());
        }
        out.extend_from_slice(&p[2..]);
    }
    while out.last() == Some(&0) {
        out.pop();
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn frame_roundtrip() {
        let t = "00112233445566778899aabbccddeeff";
        let f = build(t, 42).unwrap();
        let (e, back) = parse(&f).unwrap();
        assert_eq!(e, 42);
        assert_eq!(back, t);
    }

    #[test]
    fn bad_frames_rejected() {
        assert!(build("zz", 1).is_err());
        assert!(parse(&[0u8; 10]).is_err());
        let mut f = build("00112233445566778899aabbccddeeff", 1).unwrap();
        f[0] = 0;
        assert!(parse(&f).is_err());
    }

    #[test]
    fn signature_fragments_roundtrip() {
        let sig: Vec<u8> = (1..=64u8).collect();
        let parts = fragments(&sig).unwrap();
        assert_eq!(parts.len(), 4);
        assert_eq!(join(&parts).unwrap(), sig);
    }
}
