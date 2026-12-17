//! Προσκλήσεις εισόδου και φορτίο ζεύξης.
//!
//! Δύο είδη: σύντομος κωδικός μίας χρήσης για άμεση επαφή, και φράση έξι λέξεων
//! με μετρητή χρήσεων για μεγαλύτερο παράθυρο. Και τα δύο λήγουν, μετρούν
//! προσπάθειες ανά συνομιλητή και μπορούν να απαιτούν έγκριση ανά άτομο.
//!
//! Το QR κουβαλά μόνο δημόσια στοιχεία: αποτύπωμα, λήξη, διεύθυνση. Ο κωδικός
//! ταξιδεύει από άλλη δίοδο, αλλιώς η υποκατάσταση QR δεν ανιχνεύεται.

use crate::words;
use rand::rngs::OsRng;
use rand::RngCore;
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;

const ALPHABET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LEN: usize = 10;
const RATE_WINDOW: u64 = 60;
const RATE_MAX: usize = 5;
const MAX_PEERS: usize = 64;
pub const CODE_TTL: u64 = 120;
pub const PHRASE_TTL: u64 = 1800;
const PAIR_TAG: &str = "DIAULOS-PAIR-v1";

#[derive(Debug, PartialEq, Eq)]
pub enum Redeem {
    Accepted,
    Pending,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Code,
    Passphrase,
}

pub struct Invite {
    code: String,
    kind: Kind,
    expires: u64,
    uses_left: u32,
    require_approval: bool,
    revoked: bool,
    pending: Vec<String>,
    accepted: Vec<String>,
    attempts: BTreeMap<String, Vec<u64>>,
}

fn ct_eq(a: &str, b: &str) -> bool {
    let x = a.as_bytes();
    let y = b.as_bytes();
    if x.len() != y.len() {
        return false;
    }
    let mut diff = 0u8;
    for (i, j) in x.iter().zip(y.iter()) {
        diff |= i ^ j;
    }
    diff == 0
}

fn random_code() -> String {
    let mut buf = [0u8; CODE_LEN];
    OsRng.fill_bytes(&mut buf);
    buf.iter()
        .map(|b| ALPHABET[(*b as usize) % ALPHABET.len()] as char)
        .collect()
}

impl Invite {
    pub fn new_code(now: u64, require_approval: bool) -> Self {
        Self {
            code: random_code(),
            kind: Kind::Code,
            expires: now + CODE_TTL,
            uses_left: 1,
            require_approval,
            revoked: false,
            pending: Vec::new(),
            accepted: Vec::new(),
            attempts: BTreeMap::new(),
        }
    }

    pub fn new_passphrase(now: u64, uses: u32, require_approval: bool) -> Result<Self, String> {
        if uses == 0 {
            return Err("μηδενικές χρήσεις".to_string());
        }
        Ok(Self {
            code: words::phrase(6)?,
            kind: Kind::Passphrase,
            expires: now + PHRASE_TTL,
            uses_left: uses,
            require_approval,
            revoked: false,
            pending: Vec::new(),
            accepted: Vec::new(),
            attempts: BTreeMap::new(),
        })
    }

    pub fn code(&self) -> &str {
        &self.code
    }

    pub fn kind(&self) -> Kind {
        self.kind
    }

    pub fn expires(&self) -> u64 {
        self.expires
    }

    pub fn uses_left(&self) -> u32 {
        self.uses_left
    }

    pub fn pending(&self) -> &[String] {
        &self.pending
    }

    pub fn accepted(&self) -> &[String] {
        &self.accepted
    }

    pub fn is_live(&self, now: u64) -> bool {
        !self.revoked && now < self.expires && (self.uses_left > 0 || !self.pending.is_empty())
    }

    pub fn revoke(&mut self) {
        self.revoked = true;
        self.uses_left = 0;
        self.pending.clear();
    }

    fn rate_ok(&mut self, peer: &str, now: u64) -> bool {
        while self.attempts.len() > MAX_PEERS {
            if let Some(first) = self.attempts.keys().next().cloned() {
                self.attempts.remove(&first);
            }
        }
        let log = self.attempts.entry(peer.to_string()).or_default();
        log.retain(|t| now.saturating_sub(*t) < RATE_WINDOW);
        log.push(now);
        log.len() <= RATE_MAX
    }

    pub fn redeem(&mut self, now: u64, peer: &str, presented: &str) -> Result<Redeem, String> {
        if self.revoked {
            return Err("η πρόσκληση ανακλήθηκε".to_string());
        }
        if now >= self.expires {
            return Err("η πρόσκληση έληξε".to_string());
        }
        if !self.rate_ok(peer, now) {
            return Err("πολλές προσπάθειες, περίμενε".to_string());
        }
        if !ct_eq(&self.code, presented) {
            return Err("λάθος κωδικός".to_string());
        }
        if self.uses_left == 0 {
            return Err("εξαντλήθηκαν οι χρήσεις".to_string());
        }
        if self.accepted.iter().any(|p| p == peer) || self.pending.iter().any(|p| p == peer) {
            return Err("ο συνομιλητής έχει ήδη μπει".to_string());
        }
        if self.require_approval {
            self.pending.push(peer.to_string());
            return Ok(Redeem::Pending);
        }
        self.uses_left -= 1;
        self.accepted.push(peer.to_string());
        Ok(Redeem::Accepted)
    }

    pub fn approve(&mut self, peer: &str) -> Result<(), String> {
        let pos = self
            .pending
            .iter()
            .position(|p| p == peer)
            .ok_or_else(|| "δεν εκκρεμεί".to_string())?;
        if self.uses_left == 0 {
            return Err("εξαντλήθηκαν οι χρήσεις".to_string());
        }
        self.pending.remove(pos);
        self.uses_left -= 1;
        self.accepted.push(peer.to_string());
        Ok(())
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct QrPayload {
    pub fp: String,
    pub expires: u64,
    pub addr: String,
}

fn checksum(body: &str) -> String {
    let mut h = Sha256::new();
    h.update(body.as_bytes());
    let out = h.finalize();
    let mut s = String::new();
    for b in &out[..4] {
        s.push_str(&format!("{b:02x}"));
    }
    s
}

impl QrPayload {
    pub fn encode(&self) -> String {
        let body = format!("{PAIR_TAG}|{}|{}|{}", self.fp, self.expires, self.addr);
        format!("{body}|{}", checksum(&body))
    }

    pub fn decode(s: &str) -> Result<Self, String> {
        let parts: Vec<&str> = s.split('|').collect();
        if parts.len() != 5 {
            return Err("κακή μορφή QR".to_string());
        }
        if parts[0] != PAIR_TAG {
            return Err("άγνωστη μορφή ζεύξης".to_string());
        }
        let body = parts[..4].join("|");
        if checksum(&body) != parts[4] {
            return Err("αλλοιωμένο QR".to_string());
        }
        let expires = parts[2]
            .parse::<u64>()
            .map_err(|_| "κακή λήξη".to_string())?;
        Ok(Self {
            fp: parts[1].to_string(),
            expires,
            addr: parts[3].to_string(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn code_is_single_use() {
        let mut i = Invite::new_code(100, false);
        let c = i.code().to_string();
        assert_eq!(i.kind(), Kind::Code);
        assert_eq!(i.redeem(101, "peer-a", &c).unwrap(), Redeem::Accepted);
        assert!(i.redeem(102, "peer-b", &c).is_err());
        assert!(!i.is_live(103));
    }

    #[test]
    fn code_expires() {
        let mut i = Invite::new_code(0, false);
        let c = i.code().to_string();
        assert!(i.redeem(CODE_TTL, "p", &c).is_err());
        assert!(!i.is_live(CODE_TTL));
    }

    #[test]
    fn wrong_code_rejected_and_rate_limited() {
        let mut i = Invite::new_code(0, false);
        for n in 0..RATE_MAX {
            assert!(i.redeem(n as u64, "p", "ΛΑΘΟΣ").is_err());
        }
        let err = i.redeem(10, "p", "ΛΑΘΟΣ").unwrap_err();
        assert!(err.contains("πολλές"));
        assert!(i.is_live(10));
    }

    #[test]
    fn passphrase_counts_uses() {
        let mut i = Invite::new_passphrase(0, 3, false).unwrap();
        let c = i.code().to_string();
        assert_eq!(c.split_whitespace().count(), 6);
        assert_eq!(i.kind(), Kind::Passphrase);
        for n in 0..3 {
            let peer = format!("peer{n}");
            assert_eq!(i.redeem(n as u64 + 1, &peer, &c).unwrap(), Redeem::Accepted);
        }
        assert_eq!(i.uses_left(), 0);
        assert!(i.redeem(10, "late", &c).is_err());
    }

    #[test]
    fn approval_holds_until_approved() {
        let mut i = Invite::new_passphrase(0, 2, true).unwrap();
        let c = i.code().to_string();
        assert_eq!(i.redeem(1, "a", &c).unwrap(), Redeem::Pending);
        assert_eq!(i.uses_left(), 2);
        assert!(i.redeem(2, "a", &c).is_err());
        i.approve("a").unwrap();
        assert_eq!(i.uses_left(), 1);
        assert_eq!(i.accepted(), ["a".to_string()]);
        assert!(i.approve("a").is_err());
    }

    #[test]
    fn revoke_kills_everything() {
        let mut i = Invite::new_passphrase(0, 5, true).unwrap();
        let c = i.code().to_string();
        i.redeem(1, "a", &c).unwrap();
        i.revoke();
        assert!(!i.is_live(2));
        assert!(i.redeem(2, "b", &c).is_err());
        assert!(i.pending().is_empty());
    }

    #[test]
    fn qr_roundtrip_and_tamper() {
        let p = QrPayload {
            fp: "0011223344556677".to_string(),
            expires: 500,
            addr: "192.168.1.5:45100".to_string(),
        };
        let s = p.encode();
        assert_eq!(QrPayload::decode(&s).unwrap(), p);
        assert!(!s.contains("code"));
        let bad = s.replace("500", "900");
        assert!(QrPayload::decode(&bad).is_err());
        assert!(QrPayload::decode("άκυρο").is_err());
    }

    #[test]
    fn constant_time_compare_basics() {
        assert!(ct_eq("ΑΒΓ", "ΑΒΓ"));
        assert!(!ct_eq("ΑΒΓ", "ΑΒΔ"));
        assert!(!ct_eq("ΑΒ", "ΑΒΓ"));
    }
}
