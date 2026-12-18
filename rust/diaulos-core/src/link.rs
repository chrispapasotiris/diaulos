//! Πλήρης σύνθεση: ταυτότητα, υπογεγραμμένο bundle, χειραψία, ratchet, πλαίσια.
//! Το κλειδί ομάδας του τοπικού δικτύου παράγεται από τη χειραψία, όχι σταθερό.

use crate::identity;
use crate::kdf;
use crate::pq;
use crate::ratchet::{self, Bundle, Message, Ratchet};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};

const INFO_NET: &[u8] = b"DIAULOS-NET-v1";
const NET_SALT: &[u8] = b"DIAULOS-LINK";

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

/// Ο εκκινητής παράγει εφήμερο X25519 και encapsulation προς το bundle του άλλου.
pub fn hello(peer: &Bundle, peer_vk: &str) -> Result<(Hello, [u8; 32]), String> {
    if !ratchet::verify_bundle(peer, peer_vk) {
        return Err("μη υπογεγραμμένο bundle".to_string());
    }
    let eph = parse(&pq::x_keygen()?)?;
    let ss_x = dec(&pq::x_dh(&txt(&eph["sk"]), &peer.dh)?)?;
    let enc = parse(&pq::kem_encaps(&peer.ek)?)?;
    let ss_m = dec(&txt(&enc["ss"]))?;
    let ct_m = txt(&enc["ct"]);
    let eph_pk = txt(&eph["pk"]);
    let shared = pq::combine(
        &ss_m,
        &ss_x,
        ct_m.as_bytes(),
        eph_pk.as_bytes(),
        peer.ek.as_bytes(),
    );
    Ok((Hello { eph_pk, ct_m }, shared))
}

/// Ο αποκρινόμενος βγάζει το ίδιο μυστικό με το δικό του κλειδί.
pub fn answer(h: &Hello, me: &ratchet::Identity) -> Result<[u8; 32], String> {
    let ss_m = dec(&pq::kem_decaps(&me.pq_dk, &h.ct_m)?)?;
    let ss_x = dec(&pq::x_dh(&me.dh_sk, &h.eph_pk)?)?;
    Ok(pq::combine(
        &ss_m,
        &ss_x,
        h.ct_m.as_bytes(),
        h.eph_pk.as_bytes(),
        me.pq_ek.as_bytes(),
    ))
}

pub fn net_key(shared: &[u8; 32]) -> Result<[u8; 32], String> {
    kdf::derive32(shared, NET_SALT, INFO_NET)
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
        let (h, shared_a) = hello(&bundle, &b.ident.vk).unwrap();
        let shared_b = answer(&h, &b.rid).unwrap();
        assert_eq!(shared_a, shared_b);
        let la = Link::initiator(&shared_a, &bundle, &b.ident.vk).unwrap();
        let lb = Link::responder(&shared_b, &b.rid, &a.ident.vk).unwrap();
        (a, b, la, lb, shared_a)
    }

    #[test]
    fn handshake_agrees_and_net_key_matches() {
        let (_a, _b, _la, _lb, shared) = pair();
        let k = net_key(&shared).unwrap();
        assert_eq!(k, net_key(&shared).unwrap());
        assert_ne!(k, shared);
    }

    #[test]
    fn full_exchange_both_directions() {
        let (_a, _b, mut la, mut lb, _) = pair();
        let p = la.seal("γεια σου").unwrap();
        assert_eq!(lb.open(&p).unwrap(), "γεια σου");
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
        let b = Endpoint::new(1).unwrap();
        let stranger = Endpoint::new(1).unwrap();
        let bundle = b.bundle().unwrap();
        assert!(hello(&bundle, &stranger.ident.vk).is_err());
    }

    #[test]
    fn fingerprints_are_visible() {
        let (a, b, la, lb, _) = pair();
        assert_eq!(la.peer_fingerprint(), b.fingerprint().unwrap());
        assert_eq!(lb.peer_fingerprint(), a.fingerprint().unwrap());
    }
}
