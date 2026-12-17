//! Συμμετρική αλυσίδα κλειδιών ανά μήνυμα. Κάθε μήνυμα κρυπτογραφείται με
//! δικό του κλειδί που παράγεται από την αλυσίδα και μετά η αλυσίδα προχωρά,
//! οπότε παλιό κλειδί δεν ξαναϋπάρχει. Δεν είναι πλήρες Double Ratchet:
//! η ανανέωση προς τα πίσω και η PQ επανασυμφωνία μπαίνουν στο επόμενο βήμα.
//!
//! Οι δύο πλευρές έχουν αντίθετους ρόλους. Η αλυσίδα αποστολής του εκκινητή
//! είναι η αλυσίδα λήψης του αποκρινόμενου, και αντίστροφα. Χωρίς ρόλο,
//! κανένα μήνυμα δεν ανοίγει.

use crate::kdf;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use zeroize::Zeroizing;

const CHAIN_A: &[u8] = b"DIAULOS-CHAIN-A-v1";
const CHAIN_B: &[u8] = b"DIAULOS-CHAIN-B-v1";
const STEP: &[u8] = b"DIAULOS-CHAIN-STEP-v1";
const MSG: &[u8] = b"DIAULOS-CHAIN-MSG-v1";
const TAG: &[u8] = b"DIAULOS-MSG-v1";

pub struct Session {
    send: Zeroizing<[u8; 32]>,
    recv: Zeroizing<[u8; 32]>,
    send_n: u64,
    recv_n: u64,
    closed: bool,
    initiator: bool,
}

fn nonce(n: u64) -> [u8; 12] {
    let mut b = [0u8; 12];
    b[4..].copy_from_slice(&n.to_be_bytes());
    b
}

fn aad(n: u64, extra: &[u8]) -> Vec<u8> {
    let mut v = TAG.to_vec();
    v.extend_from_slice(&n.to_be_bytes());
    v.extend_from_slice(extra);
    v
}

impl Session {
    pub fn new(shared: &[u8], salt: &[u8], initiator: bool) -> Result<Self, String> {
        let a = kdf::derive32(shared, salt, CHAIN_A)?;
        let b = kdf::derive32(shared, salt, CHAIN_B)?;
        let (send, recv) = if initiator { (a, b) } else { (b, a) };
        Ok(Self {
            send: Zeroizing::new(send),
            recv: Zeroizing::new(recv),
            send_n: 0,
            recv_n: 0,
            closed: false,
            initiator,
        })
    }

    pub fn is_initiator(&self) -> bool {
        self.initiator
    }

    pub fn seal(&mut self, extra: &[u8], plaintext: &[u8]) -> Result<Vec<u8>, String> {
        if self.closed {
            return Err("η συνεδρία έχει κλείσει".to_string());
        }
        let mk = kdf::derive32(&self.send[..], b"", MSG)?;
        let cipher = Aes256Gcm::new_from_slice(&mk).map_err(|e| e.to_string())?;
        let ct = cipher
            .encrypt(
                Nonce::from_slice(&nonce(self.send_n)),
                Payload {
                    msg: plaintext,
                    aad: &aad(self.send_n, extra),
                },
            )
            .map_err(|_| "αποτυχία κρυπτογράφησης μηνύματος".to_string())?;
        let next = kdf::derive32(&self.send[..], b"", STEP)?;
        self.send.copy_from_slice(&next);
        self.send_n += 1;
        Ok(ct)
    }

    pub fn open(&mut self, extra: &[u8], ct: &[u8]) -> Result<Vec<u8>, String> {
        if self.closed {
            return Err("η συνεδρία έχει κλείσει".to_string());
        }
        let mk = kdf::derive32(&self.recv[..], b"", MSG)?;
        let cipher = Aes256Gcm::new_from_slice(&mk).map_err(|e| e.to_string())?;
        let pt = cipher
            .decrypt(
                Nonce::from_slice(&nonce(self.recv_n)),
                Payload {
                    msg: ct,
                    aad: &aad(self.recv_n, extra),
                },
            )
            .map_err(|_| "μη έγκυρο ή επαναλημμένο μήνυμα".to_string())?;
        let next = kdf::derive32(&self.recv[..], b"", STEP)?;
        self.recv.copy_from_slice(&next);
        self.recv_n += 1;
        Ok(pt)
    }

    pub fn close(&mut self) {
        for b in self.send.iter_mut() {
            *b = 0;
        }
        for b in self.recv.iter_mut() {
            *b = 0;
        }
        self.closed = true;
    }

    pub fn counters(&self) -> (u64, u64) {
        (self.send_n, self.recv_n)
    }

    pub fn is_closed(&self) -> bool {
        self.closed
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pair() -> (Session, Session) {
        let shared = [7u8; 32];
        (
            Session::new(&shared, b"ctx", true).unwrap(),
            Session::new(&shared, b"ctx", false).unwrap(),
        )
    }

    #[test]
    fn roundtrip_and_counters() {
        let (mut a, mut b) = pair();
        let ct = a.seal(b"chat-1", b"geia").unwrap();
        assert_eq!(b.open(b"chat-1", &ct).unwrap(), b"geia".to_vec());
        assert_eq!(a.counters(), (1, 0));
        assert_eq!(b.counters(), (0, 1));
    }

    #[test]
    fn both_directions() {
        let (mut a, mut b) = pair();
        let out = a.seal(b"c", b"pros ta mesa").unwrap();
        assert_eq!(b.open(b"c", &out).unwrap(), b"pros ta mesa".to_vec());
        let back = b.seal(b"c", b"pisw").unwrap();
        assert_eq!(a.open(b"c", &back).unwrap(), b"pisw".to_vec());
        assert_eq!(a.counters(), (1, 1));
        assert_eq!(b.counters(), (1, 1));
    }

    #[test]
    fn same_role_cannot_talk() {
        let shared = [3u8; 32];
        let mut a = Session::new(&shared, b"ctx", true).unwrap();
        let mut b = Session::new(&shared, b"ctx", true).unwrap();
        let ct = a.seal(b"c", b"x").unwrap();
        assert!(b.open(b"c", &ct).is_err());
        assert!(a.is_initiator());
    }

    #[test]
    fn replay_rejected() {
        let (mut a, mut b) = pair();
        let ct = a.seal(b"c", b"x").unwrap();
        b.open(b"c", &ct).unwrap();
        assert!(b.open(b"c", &ct).is_err());
    }

    #[test]
    fn wrong_context_rejected() {
        let (mut a, mut b) = pair();
        let ct = a.seal(b"c1", b"x").unwrap();
        assert!(b.open(b"c2", &ct).is_err());
    }

    #[test]
    fn each_message_uses_new_key() {
        let (mut a, mut b) = pair();
        let c1 = a.seal(b"c", b"same").unwrap();
        let c2 = a.seal(b"c", b"same").unwrap();
        assert_ne!(c1, c2);
        assert_eq!(b.open(b"c", &c1).unwrap(), b"same".to_vec());
        assert_eq!(b.open(b"c", &c2).unwrap(), b"same".to_vec());
    }

    #[test]
    fn close_blocks_both_sides() {
        let (mut a, mut b) = pair();
        a.close();
        assert!(a.is_closed());
        assert!(a.seal(b"c", b"x").is_err());
        b.close();
        assert!(b.is_closed());
        assert!(b.seal(b"c", b"x").is_err());
    }
}
