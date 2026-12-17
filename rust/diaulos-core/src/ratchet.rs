//! Double Ratchet με περιοδική μετακβαντική ανανέωση.
//!
//! Κάθε μήνυμα παίρνει δικό του κλειδί από την αλυσίδα και η αλυσίδα προχωρά,
//! οπότε παλιό κλειδί δεν ξαναϋπάρχει. Σε κάθε βήμα του DH ratchet γίνεται και
//! νέα encapsulation ML-KEM-768 προς το κλειδί του άλλου, και το αποτέλεσμα
//! αναμειγνύεται στο ριζικό κλειδί μαζί με το X25519. Η PQ ανανέωση είναι
//! δεμένη στο βήμα, όχι σε μετρητή μηνυμάτων, ώστε οι δύο πλευρές να την
//! εφαρμόζουν στο ίδιο λογικό σημείο.
//!
//! Μηνύματα εκτός σειράς ανοίγουν από φυλαγμένα κλειδιά με ανώτατο όριο.
//! Μήνυμα που ξαναέρχεται απορρίπτεται.

use crate::kdf;
use crate::pq;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use zeroize::Zeroizing;

const INFO_INIT: &[u8] = b"DIAULOS-RATCHET-INIT-v1";
const INFO_ROOT: &[u8] = b"DIAULOS-RATCHET-ROOT-v1";
const INFO_STEP: &[u8] = b"DIAULOS-RATCHET-STEP-v1";
const INFO_MSG: &[u8] = b"DIAULOS-RATCHET-MSG-v1";
const MAX_SKIP: u64 = 256;
const MAX_SKIPPED: usize = 512;

#[derive(Serialize, Deserialize, Clone)]
pub struct Bundle {
    pub dh: String,
    pub ek: String,
}

pub struct Identity {
    pub dh_sk: String,
    pub dh_pk: String,
    pub pq_ek: String,
    pub pq_dk: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Step {
    pub ek: String,
    pub ct: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Header {
    pub dh: String,
    pub ack: String,
    pub pn: u64,
    pub n: u64,
    pub step: Option<Step>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Message {
    pub header: Header,
    pub ct: String,
}

fn txt(v: &serde_json::Value) -> String {
    v.as_str().unwrap_or("").to_string()
}

fn parse(s: &str) -> Result<serde_json::Value, String> {
    serde_json::from_str(s).map_err(|e| e.to_string())
}

fn dec(s: &str) -> Result<Vec<u8>, String> {
    B64.decode(s).map_err(|e| e.to_string())
}

pub fn new_identity() -> Result<Identity, String> {
    let x = parse(&pq::x_keygen()?)?;
    let k = parse(&pq::kem_keygen()?)?;
    Ok(Identity {
        dh_sk: txt(&x["sk"]),
        dh_pk: txt(&x["pk"]),
        pq_ek: txt(&k["ek"]),
        pq_dk: txt(&k["dk"]),
    })
}

pub fn bundle_of(id: &Identity) -> Bundle {
    Bundle {
        dh: id.dh_pk.clone(),
        ek: id.pq_ek.clone(),
    }
}

fn nonce(n: u64) -> [u8; 12] {
    let mut b = [0u8; 12];
    b[4..].copy_from_slice(&n.to_be_bytes());
    b
}

fn root_step(rk: &[u8; 32], dh: &[u8], pq_ss: &[u8]) -> Result<([u8; 32], [u8; 32]), String> {
    let mut ikm = dh.to_vec();
    ikm.extend_from_slice(pq_ss);
    let mut out = [0u8; 64];
    kdf::derive(&ikm, rk, INFO_ROOT, &mut out)?;
    let mut a = [0u8; 32];
    let mut b = [0u8; 32];
    a.copy_from_slice(&out[..32]);
    b.copy_from_slice(&out[32..]);
    Ok((a, b))
}

pub struct Ratchet {
    dh_sk: String,
    dh_pk: String,
    pq_ek: String,
    pq_dk: String,
    remote_dh: Option<String>,
    rk: Zeroizing<[u8; 32]>,
    cks: Option<Zeroizing<[u8; 32]>>,
    ckr: Option<Zeroizing<[u8; 32]>>,
    ns: u64,
    nr: u64,
    pn: u64,
    skipped: BTreeMap<(String, u64), Zeroizing<[u8; 32]>>,
    pending: Option<Step>,
    steps: u64,
}

impl Ratchet {
    pub fn initiator(shared: &[u8], peer: &Bundle) -> Result<Self, String> {
        let me = new_identity()?;
        let mut rk = kdf::derive32(shared, INFO_INIT, INFO_ROOT)?;
        let ss_x = dec(&pq::x_dh(&me.dh_sk, &peer.dh)?)?;
        let enc = parse(&pq::kem_encaps(&peer.ek)?)?;
        let ss_m = dec(&txt(&enc["ss"]))?;
        let (nrk, cks) = root_step(&rk, &ss_x, &ss_m)?;
        rk.copy_from_slice(&nrk);
        Ok(Self {
            dh_sk: me.dh_sk,
            dh_pk: me.dh_pk,
            pq_ek: me.pq_ek.clone(),
            pq_dk: me.pq_dk,
            remote_dh: Some(peer.dh.clone()),
            rk: Zeroizing::new(rk),
            cks: Some(Zeroizing::new(cks)),
            ckr: None,
            ns: 0,
            nr: 0,
            pn: 0,
            skipped: BTreeMap::new(),
            pending: Some(Step {
                ek: me.pq_ek,
                ct: txt(&enc["ct"]),
            }),
            steps: 1,
        })
    }

    pub fn responder(shared: &[u8], id: &Identity) -> Result<Self, String> {
        let rk = kdf::derive32(shared, INFO_INIT, INFO_ROOT)?;
        Ok(Self {
            dh_sk: id.dh_sk.clone(),
            dh_pk: id.dh_pk.clone(),
            pq_ek: id.pq_ek.clone(),
            pq_dk: id.pq_dk.clone(),
            remote_dh: None,
            rk: Zeroizing::new(rk),
            cks: None,
            ckr: None,
            ns: 0,
            nr: 0,
            pn: 0,
            skipped: BTreeMap::new(),
            pending: None,
            steps: 0,
        })
    }

    pub fn steps(&self) -> u64 {
        self.steps
    }

    pub fn skipped_count(&self) -> usize {
        self.skipped.len()
    }

    fn push_skipped(&mut self, key: (String, u64), mk: [u8; 32]) {
        self.skipped.insert(key, Zeroizing::new(mk));
        while self.skipped.len() > MAX_SKIPPED {
            if let Some(first) = self.skipped.keys().next().cloned() {
                self.skipped.remove(&first);
            }
        }
    }

    fn skip_until(&mut self, pn: u64) -> Result<(), String> {
        if self.ckr.is_none() || self.remote_dh.is_none() {
            return Ok(());
        }
        if pn > MAX_SKIP {
            return Err("το παράθυρο αναμονής ξεπεράστηκε".to_string());
        }
        let old = self.remote_dh.clone().unwrap_or_default();
        let mut ckv = **self.ckr.as_ref().unwrap();
        while self.nr < pn {
            let mk = kdf::derive32(&ckv, b"", INFO_MSG)?;
            self.push_skipped((old.clone(), self.nr), mk);
            ckv = kdf::derive32(&ckv, b"", INFO_STEP)?;
            self.nr += 1;
        }
        self.ckr = Some(Zeroizing::new(ckv));
        Ok(())
    }

    pub fn encrypt(&mut self, plaintext: &[u8]) -> Result<Message, String> {
        let ckv = **self
            .cks
            .as_ref()
            .ok_or_else(|| "δεν υπάρχει αλυσίδα αποστολής".to_string())?;
        let mk = kdf::derive32(&ckv, b"", INFO_MSG)?;
        let header = Header {
            dh: self.dh_pk.clone(),
            ack: self.remote_dh.clone().unwrap_or_default(),
            pn: self.pn,
            n: self.ns,
            step: self.pending.clone(),
        };
        let aad = serde_json::to_vec(&header).map_err(|e| e.to_string())?;
        let cipher = Aes256Gcm::new_from_slice(&mk).map_err(|e| e.to_string())?;
        let ct = cipher
            .encrypt(
                Nonce::from_slice(&nonce(header.n)),
                Payload {
                    msg: plaintext,
                    aad: &aad,
                },
            )
            .map_err(|_| "αποτυχία κρυπτογράφησης".to_string())?;
        let next = kdf::derive32(&ckv, b"", INFO_STEP)?;
        self.cks = Some(Zeroizing::new(next));
        self.ns += 1;
        Ok(Message {
            header,
            ct: B64.encode(ct),
        })
    }

    fn advance_remote(&mut self, h: &Header) -> Result<(), String> {
        self.skip_until(h.pn)?;
        let ss_m = match &h.step {
            Some(st) => dec(&pq::kem_decaps(&self.pq_dk, &st.ct)?)?,
            None => Vec::new(),
        };
        let ss_x = dec(&pq::x_dh(&self.dh_sk, &h.dh)?)?;
        let (nrk, ckr) = root_step(&self.rk, &ss_x, &ss_m)?;
        self.rk.copy_from_slice(&nrk);
        self.ckr = Some(Zeroizing::new(ckr));
        self.remote_dh = Some(h.dh.clone());
        self.nr = 0;
        self.pn = self.ns;
        self.ns = 0;

        let fresh = parse(&pq::x_keygen()?)?;
        let new_sk = txt(&fresh["sk"]);
        let new_pk = txt(&fresh["pk"]);
        let ss_x2 = dec(&pq::x_dh(&new_sk, &h.dh)?)?;
        let peer_ek = h.step.as_ref().map(|s| s.ek.clone()).unwrap_or_default();
        let (ss_m2, ct2) = if peer_ek.is_empty() {
            (Vec::new(), String::new())
        } else {
            let enc = parse(&pq::kem_encaps(&peer_ek)?)?;
            (dec(&txt(&enc["ss"]))?, txt(&enc["ct"]))
        };
        let (nrk2, cks) = root_step(&self.rk, &ss_x2, &ss_m2)?;
        self.rk.copy_from_slice(&nrk2);
        self.cks = Some(Zeroizing::new(cks));
        self.dh_sk = new_sk;
        self.dh_pk = new_pk;
        self.pending = Some(Step {
            ek: self.pq_ek.clone(),
            ct: ct2,
        });
        self.steps += 1;
        Ok(())
    }

    pub fn decrypt(&mut self, m: &Message) -> Result<Vec<u8>, String> {
        let h = &m.header;
        let known = self.remote_dh.as_deref() == Some(h.dh.as_str());
        if !known {
            self.advance_remote(h)?;
        }

        let key = (h.dh.clone(), h.n);
        let mk = match self.skipped.remove(&key) {
            Some(k) => *k,
            None => {
                if h.n < self.nr {
                    return Err("επαναλημμένο μήνυμα".to_string());
                }
                if h.n - self.nr > MAX_SKIP {
                    return Err("πολύ μακριά στη σειρά".to_string());
                }
                let mut ckv = **self
                    .ckr
                    .as_ref()
                    .ok_or_else(|| "δεν υπάρχει αλυσίδα λήψης".to_string())?;
                while self.nr < h.n {
                    let sk = kdf::derive32(&ckv, b"", INFO_MSG)?;
                    self.push_skipped((h.dh.clone(), self.nr), sk);
                    ckv = kdf::derive32(&ckv, b"", INFO_STEP)?;
                    self.nr += 1;
                }
                let mk = kdf::derive32(&ckv, b"", INFO_MSG)?;
                ckv = kdf::derive32(&ckv, b"", INFO_STEP)?;
                self.ckr = Some(Zeroizing::new(ckv));
                self.nr += 1;
                mk
            }
        };

        let aad = serde_json::to_vec(h).map_err(|e| e.to_string())?;
        let ct = dec(&m.ct)?;
        let cipher = Aes256Gcm::new_from_slice(&mk).map_err(|e| e.to_string())?;
        let pt = cipher
            .decrypt(
                Nonce::from_slice(&nonce(h.n)),
                Payload {
                    msg: &ct,
                    aad: &aad,
                },
            )
            .map_err(|_| "μη έγκυρο μήνυμα".to_string())?;
        if h.ack == self.dh_pk {
            self.pending = None;
        }
        Ok(pt)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pair() -> (Ratchet, Ratchet) {
        let bob = new_identity().unwrap();
        let shared = [11u8; 32];
        let a = Ratchet::initiator(&shared, &bundle_of(&bob)).unwrap();
        let b = Ratchet::responder(&shared, &bob).unwrap();
        (a, b)
    }

    #[test]
    fn first_contact_and_reply() {
        let (mut a, mut b) = pair();
        let m = a.encrypt(b"geia").unwrap();
        assert!(m.header.step.is_some());
        assert_eq!(b.decrypt(&m).unwrap(), b"geia".to_vec());
        let r = b.encrypt(b"geia kai se sena").unwrap();
        assert_eq!(a.decrypt(&r).unwrap(), b"geia kai se sena".to_vec());
        assert!(a.steps() >= 2);
        assert!(b.steps() >= 1);
    }

    #[test]
    fn out_of_order_same_chain() {
        let (mut a, mut b) = pair();
        let m0 = a.encrypt(b"miden").unwrap();
        let m1 = a.encrypt(b"ena").unwrap();
        let m2 = a.encrypt(b"dyo").unwrap();
        assert_eq!(b.decrypt(&m2).unwrap(), b"dyo".to_vec());
        assert_eq!(b.decrypt(&m0).unwrap(), b"miden".to_vec());
        assert_eq!(b.decrypt(&m1).unwrap(), b"ena".to_vec());
        assert_eq!(b.skipped_count(), 0);
    }

    #[test]
    fn delayed_message_from_previous_chain() {
        let (mut a, mut b) = pair();
        let m0 = a.encrypt(b"miden").unwrap();
        let m1 = a.encrypt(b"ena").unwrap();
        assert_eq!(b.decrypt(&m0).unwrap(), b"miden".to_vec());
        let reply = b.encrypt(b"apantisi").unwrap();
        assert_eq!(a.decrypt(&reply).unwrap(), b"apantisi".to_vec());
        let m2 = a.encrypt(b"dyo").unwrap();
        assert_eq!(b.decrypt(&m2).unwrap(), b"dyo".to_vec());
        assert_eq!(b.decrypt(&m1).unwrap(), b"ena".to_vec());
    }

    #[test]
    fn replay_rejected() {
        let (mut a, mut b) = pair();
        let m = a.encrypt(b"x").unwrap();
        b.decrypt(&m).unwrap();
        assert!(b.decrypt(&m).is_err());
    }

    #[test]
    fn tampered_header_rejected() {
        let (mut a, mut b) = pair();
        let mut m = a.encrypt(b"x").unwrap();
        m.header.n += 1;
        assert!(b.decrypt(&m).is_err());
    }

    #[test]
    fn long_alternating_exchange() {
        let (mut a, mut b) = pair();
        for i in 0..12 {
            let out = a.encrypt(format!("a{i}").as_bytes()).unwrap();
            assert_eq!(b.decrypt(&out).unwrap(), format!("a{i}").into_bytes());
            let back = b.encrypt(format!("b{i}").as_bytes()).unwrap();
            assert_eq!(a.decrypt(&back).unwrap(), format!("b{i}").into_bytes());
        }
        assert!(a.steps() > 5);
        assert!(b.steps() > 5);
    }

    #[test]
    fn far_future_rejected() {
        let (mut a, mut b) = pair();
        let first = a.encrypt(b"x").unwrap();
        b.decrypt(&first).unwrap();
        let mut far = a.encrypt(b"y").unwrap();
        far.header.n = MAX_SKIP + 50;
        assert!(b.decrypt(&far).is_err());
    }
}
