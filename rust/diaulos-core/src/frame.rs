//! Πλαίσια σταθερού μεγέθους. Το μήκος κρύβεται με κλάσεις padding πριν τη θραύση,
//! όχι με το μήκος της τελευταίας θραύσης. Όρια σε ημιτελή, διπλότυπα και αναπαραγωγή.

use std::collections::{HashMap, VecDeque};

pub const FRAME: usize = 512;
pub const HEADER: usize = 16;
pub const PAYLOAD: usize = FRAME - HEADER;
pub const MAX_MSG: usize = 64 * 1024;
pub const MAX_FRAGS: usize = 256;
pub const MAX_OPEN: usize = 64;
pub const TTL_SECS: u64 = 120;
const DONE_CAP: usize = 1024;
const CLASSES: [usize; 8] = [256, 512, 1024, 2048, 4096, 8192, 16384, 65536];

fn padded_class(n: usize) -> Option<usize> {
    CLASSES.iter().copied().find(|c| n + 4 <= *c)
}

pub fn split(msg_id: u64, data: &[u8]) -> Result<Vec<[u8; FRAME]>, String> {
    if data.len() + 4 > MAX_MSG {
        return Err("μήνυμα πάνω από το όριο".to_string());
    }
    let class = padded_class(data.len()).ok_or_else(|| "δεν υπάρχει κλάση μεγέθους".to_string())?;
    let mut blob = vec![0u8; class];
    blob[..4].copy_from_slice(&(data.len() as u32).to_be_bytes());
    blob[4..4 + data.len()].copy_from_slice(data);
    let total = class.div_ceil(PAYLOAD);
    let mut out = Vec::with_capacity(total);
    for (i, chunk) in blob.chunks(PAYLOAD).enumerate() {
        let mut f = [0u8; FRAME];
        f[0..8].copy_from_slice(&msg_id.to_be_bytes());
        f[8..10].copy_from_slice(&(i as u16).to_be_bytes());
        f[10..12].copy_from_slice(&(total as u16).to_be_bytes());
        f[12..14].copy_from_slice(&(chunk.len() as u16).to_be_bytes());
        f[HEADER..HEADER + chunk.len()].copy_from_slice(chunk);
        out.push(f);
    }
    Ok(out)
}

struct Partial {
    total: usize,
    parts: Vec<Option<Vec<u8>>>,
    born: u64,
}

pub struct Reassembler {
    open: HashMap<u64, Partial>,
    done: HashMap<u64, u64>,
    order: VecDeque<u64>,
}

impl Default for Reassembler {
    fn default() -> Self {
        Self::new()
    }
}

impl Reassembler {
    pub fn new() -> Self {
        Self {
            open: HashMap::new(),
            done: HashMap::new(),
            order: VecDeque::new(),
        }
    }

    pub fn open_count(&self) -> usize {
        self.open.len()
    }

    fn expire(&mut self, now: u64) {
        let dead: Vec<u64> = self
            .open
            .iter()
            .filter(|(_, p)| now.saturating_sub(p.born) > TTL_SECS)
            .map(|(k, _)| *k)
            .collect();
        for k in dead {
            self.open.remove(&k);
        }
        while self.order.len() > DONE_CAP {
            if let Some(old) = self.order.pop_front() {
                self.done.remove(&old);
            }
        }
    }

    pub fn push(&mut self, frame: &[u8], now: u64) -> Result<Option<Vec<u8>>, String> {
        if frame.len() != FRAME {
            return Err("κακό μέγεθος πλαισίου".to_string());
        }
        let msg_id = u64::from_be_bytes(frame[0..8].try_into().unwrap());
        let idx = u16::from_be_bytes(frame[8..10].try_into().unwrap()) as usize;
        let total = u16::from_be_bytes(frame[10..12].try_into().unwrap()) as usize;
        let plen = u16::from_be_bytes(frame[12..14].try_into().unwrap()) as usize;
        if total == 0 || total > MAX_FRAGS {
            return Err("κακό πλήθος θραυσμάτων".to_string());
        }
        if idx >= total {
            return Err("δείκτης εκτός ορίων".to_string());
        }
        if plen == 0 || plen > PAYLOAD {
            return Err("κακό μήκος φορτίου".to_string());
        }
        self.expire(now);
        if self.done.contains_key(&msg_id) {
            return Err("διπλότυπο ολοκληρωμένου μηνύματος".to_string());
        }
        if !self.open.contains_key(&msg_id) {
            if self.open.len() >= MAX_OPEN {
                return Err("πάρα πολλά ημιτελή μηνύματα".to_string());
            }
            self.open.insert(
                msg_id,
                Partial {
                    total,
                    parts: vec![None; total],
                    born: now,
                },
            );
        }
        let part = self.open.get_mut(&msg_id).unwrap();
        if part.total != total {
            return Err("ασυνεπές πλήθος θραυσμάτων".to_string());
        }
        if part.parts[idx].is_some() {
            return Err("διπλότυπη θραύση".to_string());
        }
        part.parts[idx] = Some(frame[HEADER..HEADER + plen].to_vec());
        if part.parts.iter().any(|p| p.is_none()) {
            return Ok(None);
        }
        let mut blob = Vec::new();
        for p in &part.parts {
            blob.extend_from_slice(p.as_ref().unwrap());
        }
        self.open.remove(&msg_id);
        if blob.len() < 4 {
            return Err("ημιτελές φορτίο".to_string());
        }
        let len = u32::from_be_bytes(blob[0..4].try_into().unwrap()) as usize;
        if len + 4 > blob.len() || len > MAX_MSG {
            return Err("κακό μήκος μέσα στο φορτίο".to_string());
        }
        self.done.insert(msg_id, now);
        self.order.push_back(msg_id);
        Ok(Some(blob[4..4 + len].to_vec()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn bare(msg_id: u64, idx: u16, total: u16, plen: u16) -> [u8; FRAME] {
        let mut f = [0u8; FRAME];
        f[0..8].copy_from_slice(&msg_id.to_be_bytes());
        f[8..10].copy_from_slice(&idx.to_be_bytes());
        f[10..12].copy_from_slice(&total.to_be_bytes());
        f[12..14].copy_from_slice(&plen.to_be_bytes());
        f
    }

    #[test]
    fn roundtrip_ordered() {
        let data = vec![7u8; 1000];
        let frames = split(1, &data).unwrap();
        let mut r = Reassembler::new();
        let mut got = None;
        for f in &frames {
            got = r.push(f, 0).unwrap();
        }
        assert_eq!(got.unwrap(), data);
    }

    #[test]
    fn roundtrip_reversed() {
        let data = b"geia sou".to_vec();
        let frames = split(2, &data).unwrap();
        let mut r = Reassembler::new();
        let mut got = None;
        for f in frames.iter().rev() {
            got = r.push(f, 0).unwrap();
        }
        assert_eq!(got.unwrap(), data);
    }

    #[test]
    fn utf8_roundtrip() {
        let data = "γεια σου".as_bytes().to_vec();
        let frames = split(30, &data).unwrap();
        let mut r = Reassembler::new();
        let mut got = None;
        for f in &frames {
            got = r.push(f, 0).unwrap();
        }
        assert_eq!(got.unwrap(), data);
    }

    #[test]
    fn padding_hides_length() {
        let a = split(3, &[1u8; 100]).unwrap();
        let b = split(4, &[1u8; 200]).unwrap();
        assert_eq!(a.len(), b.len());
    }

    #[test]
    fn different_classes_differ() {
        let a = split(20, &[1u8; 100]).unwrap();
        let b = split(21, &[1u8; 900]).unwrap();
        assert!(b.len() > a.len());
    }

    #[test]
    fn duplicate_fragment_rejected() {
        let frames = split(5, &[1u8; 1000]).unwrap();
        let mut r = Reassembler::new();
        r.push(&frames[0], 0).unwrap();
        assert!(r.push(&frames[0], 0).is_err());
    }

    #[test]
    fn completed_replay_rejected() {
        let frames = split(6, b"x").unwrap();
        let mut r = Reassembler::new();
        for f in &frames {
            r.push(f, 0).unwrap();
        }
        assert!(r.push(&frames[0], 1).is_err());
    }

    #[test]
    fn bad_index_rejected() {
        let mut r = Reassembler::new();
        assert!(r.push(&bare(9, 5, 1, 10), 0).is_err());
    }

    #[test]
    fn zero_total_rejected() {
        let mut r = Reassembler::new();
        assert!(r.push(&bare(9, 0, 0, 10), 0).is_err());
    }

    #[test]
    fn zero_payload_rejected() {
        let mut r = Reassembler::new();
        assert!(r.push(&bare(9, 0, 1, 0), 0).is_err());
    }

    #[test]
    fn oversized_payload_rejected() {
        let mut r = Reassembler::new();
        assert!(r.push(&bare(9, 0, 1, (PAYLOAD + 1) as u16), 0).is_err());
    }

    #[test]
    fn bad_size_rejected() {
        let mut r = Reassembler::new();
        assert!(r.push(&[0u8; 10], 0).is_err());
    }

    #[test]
    fn total_mismatch_rejected() {
        let frames = split(10, &[1u8; 1000]).unwrap();
        let mut r = Reassembler::new();
        r.push(&frames[0], 0).unwrap();
        let mut bad = frames[1];
        bad[10..12].copy_from_slice(&99u16.to_be_bytes());
        assert!(r.push(&bad, 0).is_err());
    }

    #[test]
    fn ttl_evicts_partials() {
        let frames = split(11, &[1u8; 1000]).unwrap();
        let mut r = Reassembler::new();
        r.push(&frames[0], 0).unwrap();
        assert_eq!(r.open_count(), 1);
        r.push(&frames[1], TTL_SECS + 1).unwrap();
        assert_eq!(r.open_count(), 1);
    }

    #[test]
    fn too_many_open_rejected() {
        let mut r = Reassembler::new();
        for i in 0..MAX_OPEN {
            let frames = split(100 + i as u64, &[1u8; 1000]).unwrap();
            r.push(&frames[0], 0).unwrap();
        }
        let extra = split(999, &[1u8; 1000]).unwrap();
        assert!(r.push(&extra[0], 0).is_err());
    }

    #[test]
    fn oversize_rejected() {
        assert!(split(12, &[0u8; MAX_MSG]).is_err());
    }
}
