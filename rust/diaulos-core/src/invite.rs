//! Προσκλήσεις εισόδου και φορτίο ζεύξης.
//!
//! Το όριο προσπαθειών δεν μηδενίζεται από εισβολή νέων συνομιλητών: όταν ο
//! πίνακας γεμίσει, οι νέοι απορρίπτονται αντί να εκτοπίζουν τους υπάρχοντες.
//! Άδειο ημερολόγιο ελευθερώνει τη θέση του μόνο αφού περάσει το παράθυρο.
//!
//! Το QR κουβαλά μόνο δημόσια στοιχεία και το άθροισμά του πιάνει φθορά,
//! όχι πλαστογράφηση. Η αυθεντικότητα έρχεται από την επαλήθευση του
//! αποτυπώματος εκτός καναλιού, γι' αυτό το αποτύπωμα και η διεύθυνση
//! επικυρώνονται μορφολογικά και η διεύθυνση πρέπει να είναι ιδιωτική.

use crate::lan::is_private;
use crate::words;
use rand::rngs::OsRng;
use rand::RngCore;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, VecDeque};
use std::net::SocketAddr;

const ALPHABET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LEN: usize = 10;
const RATE_WINDOW: u64 = 60;
const RATE_MAX: usize = 5;
const MAX_PEERS: usize = 64;
pub const CODE_TTL: u64 = 120;
pub const PHRASE_TTL: u64 = 1800;
pub const FP_HEX: usize = 32;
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
    peer_order: VecDeque<String>,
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

pub fn normalize_fp(s: &str) -> Result<String, String> {
    let clean: String = s
        .chars()
        .filter(|c| !c.is_whitespace())
        .collect::<String>()
        .to_lowercase();
    if clean.len() != FP_HEX || clean.chars().any(|c| !c.is_ascii_hexdigit()) {
        return Err("κακό αποτύπωμα".to_string());
    }
    Ok(clean)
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
            peer_order: VecDeque::new(),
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
            peer_order: VecDeque::new(),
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
        !self.revoked && now < self.expires && self.uses_left > 0
    }

    pub fn revoke(&mut self) {
        self.revoked = true;
        self.uses_left = 0;
        self.pending.clear();
    }

    fn rate_ok(&mut self, peer: &str, now: u64) -> Result<(), String> {
        let mut empty: Vec<String> = Vec::new();
        for (p, log) in self.attempts.iter_mut() {
            log.retain(|t| now.saturating_sub(*t) < RATE_WINDOW);
            if log.is_empty() {
                empty.push(p.clone());
            }
        }
        for p in empty {
            self.attempts.remove(&p);
            self.peer_order.retain(|x| x != &p);
        }
        if !self.attempts.contains_key(peer) {
            if self.attempts.len() >= MAX_PEERS {
                return Err("πάρα πολλοί συνομιλητές, περίμενε".to_string());
            }
            self.peer_order.push_back(peer.to_string());
        }
        let log = self.attempts.entry(peer.to_string()).or_default();
        log.push(now);
        if log.len() > RATE_MAX {
            return Err("πολλές προσπάθειες, περίμενε".to_string());
        }
        Ok(())
    }

    pub fn redeem(&mut self, now: u64, peer: &str, presented: &str) -> Result<Redeem, String> {
        if self.revoked {
            return Err("η πρόσκληση ανακλήθηκε".to_string());
        }
        if now >= self.expires {
            return Err("η πρόσκληση έληξε".to_string());
        }
        self.rate_ok(peer, now)?;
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
    pub fn new(fp: &str, expires: u64, addr: &str) -> Result<Self, String> {
        let fp = normalize_fp(fp)?;
        let parsed: SocketAddr = addr.parse().map_err(|_| "κακή διεύθυνση".to_string())?;
        if !is_private(parsed.ip()) {
            return Err("μη ιδιωτική διεύθυνση στο QR".to_string());
        }
        Ok(Self {
            fp,
            expires,
            addr: parsed.to_string(),
        })
    }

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
            return Err("φθαρμένο QR".to_string());
        }
        let expires = parts[2]
            .parse::<u64>()
            .map_err(|_| "κακή λήξη".to_string())?;
        Self::new(parts[1], expires, parts[3])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const FP: &str = "00112233445566778899aabbccddeeff";

    #[test]
    fn code_is_single_use_and_expires() {
        let mut i = Invite::new_code(100, false);
        let c = i.code().to_string();
        assert_eq!(i.redeem(101, "a", &c).unwrap(), Redeem::Accepted);
        assert!(i.redeem(102, "b", &c).is_err());
        assert!(!i.is_live(103));
        let mut j = Invite::new_code(0, false);
        let cj = j.code().to_string();
        assert!(j.redeem(CODE_TTL, "p", &cj).is_err());
    }

    #[test]
    fn flooding_new_peers_does_not_reset_victim() {
        let mut i = Invite::new_passphrase(0, 50, false).unwrap();
        for n in 0..RATE_MAX {
            assert!(i.redeem(n as u64, "victim", "ΛΑΘΟΣ").is_err());
        }
        let err = i.redeem(10, "victim", "ΛΑΘΟΣ").unwrap_err();
        assert!(err.contains("πολλές"));
        for k in 0..(MAX_PEERS * 2) {
            let _ = i.redeem(11, &format!("flood{k}"), "ΛΑΘΟΣ");
        }
        let again = i.redeem(12, "victim", "ΛΑΘΟΣ").unwrap_err();
        assert!(again.contains("πολλές"), "το όριο του θύματος μηδενίστηκε");
    }

    #[test]
    fn window_frees_slots() {
        let mut i = Invite::new_passphrase(0, 50, false).unwrap();
        for k in 0..MAX_PEERS {
            let _ = i.redeem(0, &format!("p{k}"), "ΛΑΘΟΣ");
        }
        assert!(i.redeem(1, "new", "ΛΑΘΟΣ").is_err());
        assert!(i.redeem(RATE_WINDOW + 1, "new", "ΛΑΘΟΣ").is_err());
    }

    #[test]
    fn passphrase_counts_uses() {
        let mut i = Invite::new_passphrase(0, 3, false).unwrap();
        let c = i.code().to_string();
        assert_eq!(c.split_whitespace().count(), 6);
        for n in 0..3 {
            assert_eq!(
                i.redeem(n as u64 + 1, &format!("peer{n}"), &c).unwrap(),
                Redeem::Accepted
            );
        }
        assert_eq!(i.uses_left(), 0);
        assert!(!i.is_live(10));
        assert!(i.redeem(10, "late", &c).is_err());
    }

    #[test]
    fn approval_holds_until_approved() {
        let mut i = Invite::new_passphrase(0, 2, true).unwrap();
        let c = i.code().to_string();
        assert_eq!(i.redeem(1, "a", &c).unwrap(), Redeem::Pending);
        assert_eq!(i.uses_left(), 2);
        assert!(i.is_live(2));
        i.approve("a").unwrap();
        assert_eq!(i.uses_left(), 1);
        assert!(i.approve("a").is_err());
    }

    #[test]
    fn exhausted_pending_is_not_live() {
        let mut i = Invite::new_passphrase(0, 1, true).unwrap();
        let c = i.code().to_string();
        i.redeem(1, "a", &c).unwrap();
        i.approve("a").unwrap();
        assert!(!i.is_live(2));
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
    fn qr_validates_fingerprint_and_address() {
        assert!(QrPayload::new(FP, 500, "192.168.1.5:45100").is_ok());
        assert!(QrPayload::new("00 11 22 33", 500, "10.0.0.1:1").is_err());
        assert!(QrPayload::new("zz", 500, "10.0.0.1:1").is_err());
        assert!(QrPayload::new(FP, 500, "8.8.8.8:45100").is_err());
        assert!(QrPayload::new(FP, 500, "χωρίς διεύθυνση").is_err());
        let spaced =
            QrPayload::new("00112233 44556677 8899aabb ccddeeff", 500, "10.0.0.1:1").unwrap();
        assert_eq!(spaced.fp, FP);
    }

    #[test]
    fn qr_roundtrip_and_corruption() {
        let p = QrPayload::new(FP, 500, "192.168.1.5:45100").unwrap();
        let s = p.encode();
        assert_eq!(QrPayload::decode(&s).unwrap(), p);
        assert!(QrPayload::decode(&s.replace("500", "900")).is_err());
        assert!(QrPayload::decode("άκυρο").is_err());
    }

    #[test]
    fn constant_time_compare_basics() {
        assert!(ct_eq("ΑΒΓ", "ΑΒΓ"));
        assert!(!ct_eq("ΑΒΓ", "ΑΒΔ"));
        assert!(!ct_eq("ΑΒ", "ΑΒΓ"));
    }
}
