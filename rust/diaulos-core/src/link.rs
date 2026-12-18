//! Πλήρης σύνθεση: ταυτότητα, υπογεγραμμένο bundle, χειραψία, ratchet, πλαίσια.
//!
//! Το Hello υπογράφεται από την ταυτότητα του εκκινητή και δεσμεύει το
//! αποτύπωμα του παραλήπτη, ώστε ο αποκρινόμενος να ξέρει ποιος καλεί και
//! να μην μπορεί να γίνει αντικατάσταση ταυτότητας.
//!
//! Δύο κλειδιά, όχι ένα: το link_key ανοίγει το κανάλι του ζεύγους για τη
//! διαμοίραση του μυστικού ομάδας, και το group_key κλειδώνει τα πλαίσια που
//! προωθούνται από κόμβους που δεν είναι μέρος της χειραψίας.

use crate::identity;
use crate::kdf;
use crate::pq;
use crate::ratchet::{self, Bundle, Message, Ratchet};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};

const INFO_LINK: &[u8] = b"DIAULOS-LINK-KEY-v1";
const INFO_GROUP: &[u8] = b"DIAULOS-GROUP-KEY-v1";
const LINK_SALT: &[u8] = b"DIAULOS-LINK";
const HELLO_LABEL: &str = "DIAULOS-HELLO-v1";

pub struct Endpoint {
    pub ident: identity::Identity,
    pub rid: ratchet::Identity,
    pub epoch: u64,
}

impl Endpoint {
    pub fn new(epoch: u64) -> Result<Self, String> {
        Ok(Self {
            ident: identity::generate()?,
            rid: ratchet::new_identity()?,
            epoch,
        })
    }
    pub fn bundle(&self) -> Result<Bundle, String> {
        ratchet::bundle_of(&self.rid, &self.ident, self.epoch)
    }
    pub fn fingerprint(&self) -> Result<String, String> {
        identity::fingerprint(&self.ident.vk)
    }
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Hello {
    pub eph_pk: String,
    pub ct_m: String,
    pub vk: String,
    pub sig: String,
}

fn parse(s: &str) -> Result<serde_json::Value, String> {
    serde_json::from_str(s).map_err(|e| e.to_string())
}
fn txt(v: &serde_json::Value) -> String {
    v.as_str().unwrap_or("").to_string()
}
fn dec(s: &str) -> Result<Vec<u8>, String> {
    B64.decode(s).map_err(|e| e.to_string())
}

fn hello_stmt(eph_pk: &str, ct_m: &str, peer_fp: &str) -> Vec<u8> {
    format!("{HELLO_LABEL}|{eph_pk}|{ct_m}|{peer_fp}").into_bytes()
}

pub fn hello(
    peer: &Bundle,
    peer_vk: &str,
    me: &identity::Identity,
) -> Result<(Hello, [u8; 32]), String> {
    if !ratchet::verify_bundle(peer, peer_vk) {
        return Err("μη υπογεγραμμένο bundle".to_string());
    }
    let peer_fp = identity::fingerprint(peer_vk)?;
    let eph = parse(&pq::x_keygen()?)?;
    let eph_pk = txt(&eph["pk"]);
    let ss_x = dec(&pq::x_dh(&txt(&eph["sk"]), &peer.dh)?)?;
    let enc = parse(&pq::kem_encaps(&peer.ek)?)?;
    let ss_m = dec(&txt(&enc["ss"]))?;
    let ct_m = txt(&enc["ct"]);
    let shared = pq::combine(&ss_m, &ss_x, &dec(&ct_m)?, &dec(&eph_pk)?, &dec(&peer.ek)?);
    let sig = pq::dsa_sign(&me.sk, &hello_stmt(&eph_pk, &ct_m, &peer_fp))?;
    Ok((
        Hello {
            eph_pk,
            ct_m,
            vk: me.vk.clone(),
            sig,
        },
        shared,
    ))
}

/// Επιστρέφει το κοινό μυστικό και την επαληθευμένη ταυτότητα του εκκινητή.
pub fn answer(
    h: &Hello,
    me: &ratchet::Identity,
    my_fp: &str,
) -> Result<([u8; 32], String), String> {
    if !pq::dsa_verify(&h.vk, &hello_stmt(&h.eph_pk, &h.ct_m, my_fp), &h.sig) {
        return Err("μη υπογεγραμμένο Hello".to_string());
    }
    let ss_m = dec(&pq::kem_decaps(&me.pq_dk, &h.ct_m)?)?;
    let ss_x = dec(&pq::x_dh(&me.dh_sk, &h.eph_pk)?)?;
    let shared = pq::combine(
        &ss_m,
        &ss_x,
        &dec(&h.ct_m)?,
        &dec(&h.eph_pk)?,
        &dec(&me.pq_ek)?,
    );
    Ok((shared, h.vk.clone()))
}

pub fn link_key(shared: &[u8; 32]) -> Result<[u8; 32], String> {
    kdf::derive32(shared, LINK_SALT, INFO_LINK)
}

pub fn new_group_secret() -> [u8; 32] {
    new_group_secret_with(None)
}

/// Με προαιρετικό θόρυβο αισθητήρων από το στρώμα συσκευής.
/// Ο θόρυβος ανακατεύεται, δεν αντικαθιστά το λειτουργικό.
pub fn new_group_secret_with(noise: Option<&[u8]>) -> [u8; 32] {
    *crate::entropy::hardened(noise)
}

pub fn group_key(secret: &[u8; 32], group_id: &str) -> Result<[u8; 32], String> {
    if group_id.is_empty() {
        return Err("κενό αναγνωριστικό ομάδας".to_string());
    }
    kdf::derive32(secret, group_id.as_bytes(), INFO_GROUP)
}

pub struct Link {
    r: Ratchet,
    peer_fp: String,
}

impl Link {
    pub fn initiator(shared: &[u8; 32], peer: &Bundle, peer_vk: &str) -> Result<Self, String> {
        Ok(Self {
            r: Ratchet::initiator(shared, peer, peer_vk)?,
            peer_fp: identity::fingerprint(peer_vk)?,
        })
    }
    pub fn responder(
        shared: &[u8; 32],
        me: &ratchet::Identity,
        peer_vk: &str,
    ) -> Result<Self, String> {
        Ok(Self {
            r: Ratchet::responder(shared, me)?,
            peer_fp: identity::fingerprint(peer_vk)?,
        })
    }
    pub fn peer_fingerprint(&self) -> &str {
        &self.peer_fp
    }
    pub fn steps(&self) -> u64 {
        self.r.steps()
    }
    pub fn seal(&mut self, text: &str) -> Result<Vec<u8>, String> {
        let m = self.r.encrypt(text.as_bytes())?;
        serde_json::to_vec(&m).map_err(|e| e.to_string())
    }
    pub fn seal_group_secret(
        &mut self,
        secret: &[u8; 32],
        group_id: &str,
    ) -> Result<Vec<u8>, String> {
        self.seal(&format!("GROUP|{group_id}|{}", B64.encode(secret)))
    }
    pub fn open_group_secret(&mut self, payload: &[u8]) -> Result<([u8; 32], String), String> {
        let text = self.open(payload)?;
        let parts: Vec<&str> = text.split('|').collect();
        if parts.len() != 3 || parts[0] != "GROUP" {
            return Err("δεν είναι μυστικό ομάδας".to_string());
        }
        let raw = dec(parts[2])?;
        let arr: [u8; 32] = raw
            .try_into()
            .map_err(|_| "κακό μήκος μυστικού".to_string())?;
        Ok((arr, parts[1].to_string()))
    }
    pub fn open(&mut self, payload: &[u8]) -> Result<String, String> {
        let m: Message = serde_json::from_slice(payload).map_err(|e| e.to_string())?;
        let raw = self.r.decrypt(&m)?;
        String::from_utf8(raw).map_err(|_| "μη έγκυρο κείμενο".to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pair() -> (Endpoint, Endpoint, Link, Link, [u8; 32]) {
        let a = Endpoint::new(1).unwrap();
        let b = Endpoint::new(1).unwrap();
        let bundle = b.bundle().unwrap();
        let (h, sa) = hello(&bundle, &b.ident.vk, &a.ident).unwrap();
        let (sb, vk) = answer(&h, &b.rid, &b.fingerprint().unwrap()).unwrap();
        assert_eq!(sa, sb);
        assert_eq!(vk, a.ident.vk);
        let la = Link::initiator(&sa, &bundle, &b.ident.vk).unwrap();
        let lb = Link::responder(&sb, &b.rid, &vk).unwrap();
        (a, b, la, lb, sa)
    }

    #[test]
    fn keys_are_separate() {
        let (_a, _b, _la, _lb, shared) = pair();
        let lk = link_key(&shared).unwrap();
        let gk = group_key(&shared, "ομάδα").unwrap();
        assert_ne!(lk, gk);
        assert_ne!(lk, shared);
        assert!(group_key(&shared, "").is_err());
    }

    #[test]
    fn unsigned_hello_rejected() {
        let a = Endpoint::new(1).unwrap();
        let b = Endpoint::new(1).unwrap();
        let bundle = b.bundle().unwrap();
        let (mut h, _) = hello(&bundle, &b.ident.vk, &a.ident).unwrap();
        h.eph_pk = crate::pq::x_keygen()
            .unwrap()
            .split('"')
            .nth(7)
            .unwrap_or("")
            .to_string();
        assert!(answer(&h, &b.rid, &b.fingerprint().unwrap()).is_err());
    }

    #[test]
    fn hello_bound_to_recipient() {
        let a = Endpoint::new(1).unwrap();
        let b = Endpoint::new(1).unwrap();
        let other = Endpoint::new(1).unwrap();
        let bundle = b.bundle().unwrap();
        let (h, _) = hello(&bundle, &b.ident.vk, &a.ident).unwrap();
        assert!(answer(&h, &b.rid, &other.fingerprint().unwrap()).is_err());
    }

    #[test]
    fn full_exchange_and_group_secret() {
        let (_a, _b, mut la, mut lb, _) = pair();
        let secret = new_group_secret();
        let p = la.seal_group_secret(&secret, "παρέα").unwrap();
        let (got, id) = lb.open_group_secret(&p).unwrap();
        assert_eq!(got, secret);
        assert_eq!(id, "παρέα");
        let m = la.seal("γεια").unwrap();
        assert_eq!(lb.open(&m).unwrap(), "γεια");
        let back = lb.seal("και σε σένα").unwrap();
        assert_eq!(la.open(&back).unwrap(), "και σε σένα");
    }

    #[test]
    fn out_of_order_and_replay() {
        let (_a, _b, mut la, mut lb, _) = pair();
        let p0 = la.seal("μηδέν").unwrap();
        let p1 = la.seal("ένα").unwrap();
        assert_eq!(lb.open(&p1).unwrap(), "ένα");
        assert_eq!(lb.open(&p0).unwrap(), "μηδέν");
        assert!(lb.open(&p0).is_err());
    }

    #[test]
    fn tampered_payload_rejected() {
        let (_a, _b, mut la, mut lb, _) = pair();
        let mut p = la.seal("x").unwrap();
        let last = p.len() - 3;
        p[last] ^= 0x20;
        assert!(lb.open(&p).is_err());
    }

    #[test]
    fn stranger_bundle_rejected() {
        let a = Endpoint::new(1).unwrap();
        let b = Endpoint::new(1).unwrap();
        let s = Endpoint::new(1).unwrap();
        assert!(hello(&b.bundle().unwrap(), &s.ident.vk, &a.ident).is_err());
    }
}
