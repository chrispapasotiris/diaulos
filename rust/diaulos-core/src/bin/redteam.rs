//! Επιτιθέμενος που γνωρίζει το πρωτόκολλο. Κάθε επίθεση πρέπει να αποτυγχάνει.
//! Κάθε επίθεση παίρνει δικό της φρέσκο μήνυμα, αλλιώς μετράς επανάληψη
//! αντί για αυτό που νομίζεις ότι μετράς.

use diaulos_core::envelope;
use diaulos_core::lan::LanNode;
use diaulos_core::link::{self, Endpoint, Link};
use diaulos_core::media;
use diaulos_core::ratchet;
use diaulos_core::safe::{Access, Safe};
use std::net::SocketAddr;

fn addr(s: &str) -> SocketAddr {
    s.parse().unwrap()
}

struct Report {
    tried: usize,
    broken: Vec<String>,
}

impl Report {
    fn new() -> Self {
        Self {
            tried: 0,
            broken: Vec::new(),
        }
    }
    fn check(&mut self, name: &str, held: bool) {
        self.tried += 1;
        if held {
            println!("redteam: {name} — αποκρούστηκε");
        } else {
            println!("redteam: {name} — ΠΕΡΑΣΕ");
            self.broken.push(name.to_string());
        }
    }
}

fn pair() -> (Endpoint, Endpoint, Link, Link) {
    let a = Endpoint::new(1).expect("a");
    let b = Endpoint::new(1).expect("b");
    let bundle = b.bundle().expect("bundle");
    let (h, sa) = link::hello(&bundle, &b.ident.vk, &a.ident).expect("hello");
    let (sb, vk) = link::answer(&h, &b.rid, &b.fingerprint().expect("fp")).expect("answer");
    let la = Link::initiator(&sa, &bundle, &b.ident.vk).expect("la");
    let lb = Link::responder(&sb, &b.rid, &vk).expect("lb");
    (a, b, la, lb)
}

fn main() {
    let mut r = Report::new();
    let (a, b, mut la, mut lb) = pair();

    let m1 = la.seal("νόμιμο ένα").expect("seal m1");
    let mut forged = m1.clone();
    let stranger = ratchet::new_identity().expect("stranger");
    if let Ok(mut msg) = serde_json::from_slice::<ratchet::Message>(&forged) {
        msg.header.dh = stranger.dh_pk.clone();
        msg.header.step = None;
        forged = serde_json::to_vec(&msg).expect("reserialize");
    }
    let held = lb.open(&forged).is_err() && lb.open(&m1).is_ok();
    r.check("πλαστή κεφαλίδα χωρίς κλειδί", held);

    let m2 = la.seal("νόμιμο δύο").expect("seal m2");
    let mut flipped = m2.clone();
    let n = flipped.len() - 4;
    flipped[n] ^= 0x10;
    let held = lb.open(&flipped).is_err() && lb.open(&m2).is_ok();
    r.check("αλλοιωμένο σώμα με σωστή κεφαλίδα", held);

    let m3 = la.seal("νόμιμο τρία").expect("seal m3");
    assert!(lb.open(&m3).is_ok());
    let held = lb.open(&m3).is_err();
    r.check("επανάληψη ανοιγμένου μηνύματος", held);

    let old = la.seal("παλιό").expect("seal old");
    assert!(lb.open(&old).is_ok());
    for i in 0..1100 {
        let p = la.seal(&format!("όγκος {i}")).expect("seal bulk");
        assert!(lb.open(&p).is_ok());
    }
    let held = lb.open(&old).is_err();
    r.check("επανάληψη μετά από εκτόπιση ουράς πλαισίων", held);

    let (_a2, _b2, mut la2, mut lb2) = pair();
    let mut batch = Vec::new();
    for i in 0..40 {
        batch.push(la2.seal(&format!("εκτός σειράς {i}")).expect("seal ooo"));
    }
    let newest = batch.pop().expect("newest");
    let opened = lb2.open(&newest).is_ok();
    let oldest = lb2.open(&batch[0]).is_ok();
    let after = la2.seal("μετά το παράθυρο").expect("seal after");
    let held = opened && oldest && lb2.open(&after).is_ok();
    r.check("εκτός σειράς παράθυρο και ζωντανή κατάσταση", held);

    let bundle = b.bundle().expect("bundle b");
    let held = link::hello(&bundle, &a.ident.vk, &a.ident).is_err();
    r.check("αντικατάσταση bundle με ξένη ταυτότητα", held);

    let (h, _) = link::hello(&bundle, &b.ident.vk, &a.ident).expect("hello");
    let mut tampered = h.clone();
    tampered.sig = String::new();
    let held = link::answer(&tampered, &b.rid, &b.fingerprint().expect("fp")).is_err();
    r.check("Hello χωρίς υπογραφή", held);

    let held = link::answer(&h, &b.rid, &a.fingerprint().expect("fp")).is_err();
    r.check("Hello δεμένο σε άλλον παραλήπτη", held);

    let cheap = envelope::seal_with("φράση", "κλειδί".as_bytes(), envelope::TEST).expect("cheap");
    let held = envelope::open_prod("φράση", &cheap).is_err();
    r.check("υποβάθμιση κόστους KDF", held);

    let pass = "έξι λέξεις κωδικός";
    let mut s =
        Safe::create_with(pass, Some("κάτω από πίεση"), true, 0, envelope::TEST).expect("safe");
    s.attempt(0, pass).expect("unlock");
    s.put("μυστικό", "δεδομένα".as_bytes(), 1).expect("put");
    let duress = s.attempt(2, "κάτω από πίεση").expect("duress");
    let held = duress == Access::Duress && s.ids().is_empty() && !s.is_unlocked();
    r.check("εξαναγκαστικός κωδικός σβήνει", held);

    let mut s2 = Safe::create_with(pass, None, false, 0, envelope::TEST).expect("safe2");
    s2.attempt(0, "λάθος").expect("f1");
    s2.attempt(1, "λάθος").expect("f2");
    let wait = s2.attempt(2, "λάθος").expect("f3");
    let held =
        matches!(wait, Access::Wait(_)) && matches!(s2.attempt(3, pass), Ok(Access::Wait(_)));
    r.check("κλιμάκωση μπλοκάρει και τον σωστό κωδικό", held);

    let key = [5u8; 32];
    let mut na = LanNode::bind(addr("127.0.0.1:0"), key).expect("na");
    let mut nb = LanNode::bind(addr("127.0.0.1:0"), key).expect("nb");
    let mut evil = LanNode::bind(addr("127.0.0.1:0"), [9u8; 32]).expect("evil");
    let aa = na.local_addr().expect("aa");
    let ba = nb.local_addr().expect("ba");
    na.add_peer(ba).expect("peer");
    nb.add_peer(aa).expect("peer");
    evil.add_peer(ba).expect("evil peer");
    evil.send("έγχυση".as_bytes()).expect("evil send");
    let mut got = 0;
    for round in 0..40u64 {
        na.poll(round, 64);
        got += nb.poll(round, 64).len();
    }
    r.check("έγχυση με λάθος κλειδί ομάδας", got == 0);

    let mut outsider = LanNode::bind(addr("127.0.0.1:0"), key).expect("outsider");
    outsider.add_peer(ba).expect("outsider peer");
    outsider
        .send("από άγνωστο".as_bytes())
        .expect("outsider send");
    let mut got2 = 0;
    for round in 40..80u64 {
        na.poll(round, 64);
        got2 += nb.poll(round, 64).len();
    }
    r.check("έγχυση από άγνωστο κόμβο", got2 == 0);

    let mut tiff = b"MM\0\x2a\0\0\0\x08".to_vec();
    tiff.extend_from_slice(&1u16.to_be_bytes());
    tiff.extend_from_slice(&0x8825u16.to_be_bytes());
    tiff.extend_from_slice(&[0, 4, 0, 0, 0, 1, 0, 0, 0, 0]);
    let mut exif = b"Exif\0\0".to_vec();
    exif.extend_from_slice(&tiff);
    let mut jpeg = vec![0xFF, 0xD8, 0xFF, 0xE1];
    jpeg.extend_from_slice(&((exif.len() + 2) as u16).to_be_bytes());
    jpeg.extend_from_slice(&exif);
    jpeg.extend_from_slice(&[0xFF, 0xDA, 0x00, 0x02, 0x11, 0x22, 0xFF, 0xD9]);
    let clean = media::scrub_jpeg(&jpeg).expect("scrub");
    let held = media::inspect_jpeg(&clean)
        .expect("inspect clean")
        .is_empty();
    r.check("GPS αφαιρείται από εικόνα", held);

    let held = media::scrub_jpeg(&jpeg[..12]).is_err();
    r.check("κομμένη εικόνα απορρίπτεται χωρίς κατάρρευση", held);

    let seed = [7u8; 32];
    let flat = vec![0x40u8; 4096];
    let held =
        *diaulos_core::entropy::mix(&seed, Some(&flat)) == *diaulos_core::entropy::mix(&seed, None);
    r.check("σταθερός θόρυβος δεν αντικαθιστά το λειτουργικό", held);

    let va: Vec<u8> = (0..4096).map(|i| (i % 251) as u8).collect();
    let vb: Vec<u8> = va.iter().map(|x| x | 0xFC).collect();
    let held = *diaulos_core::entropy::extract_lsb(&va) == *diaulos_core::entropy::extract_lsb(&vb);
    r.check("το προβλέψιμο σήμα στα ψηλά bits απορρίπτεται", held);

    let held = *diaulos_core::entropy::hardened(None) != *diaulos_core::entropy::hardened(None);
    r.check("κάθε παραγωγή υλικού είναι φρέσκια", held);

    let held = *diaulos_core::entropy::mix(&[1u8; 32], Some(&va))
        != *diaulos_core::entropy::mix(&[2u8; 32], Some(&va));
    r.check("ο αισθητήρας δεν εξουδετερώνει το λειτουργικό", held);

    println!("redteam: {} επιθέσεις, {} πέρασαν", r.tried, r.broken.len());
    if !r.broken.is_empty() {
        for name in &r.broken {
            eprintln!("redteam: ΕΠΙΤΥΧΙΑ ΕΠΙΘΕΣΗΣ {name}");
        }
        std::process::exit(1);
    }
    println!("redteam: όλες αποκρούστηκαν");
}
