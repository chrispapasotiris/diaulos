//! Δύο πραγματικοί κόμβοι: ταυτότητα, υπογεγραμμένο bundle, χειραψία,
//! κλειδί ομάδας από τη χειραψία, ratchet, πλαίσια, τοπικό δίκτυο.

use diaulos_core::lan::LanNode;
use diaulos_core::link::{self, Endpoint, Link};
use std::net::SocketAddr;

fn bind(key: [u8; 32]) -> LanNode {
    let a: SocketAddr = "127.0.0.1:0".parse().unwrap();
    LanNode::bind(a, key).expect("bind")
}

fn main() {
    let a = Endpoint::new(1).expect("endpoint a");
    let b = Endpoint::new(1).expect("endpoint b");
    let bundle = b.bundle().expect("bundle");
    let (hello, shared_a) = link::hello(&bundle, &b.ident.vk).expect("hello");
    let shared_b = link::answer(&hello, &b.rid).expect("answer");
    assert_eq!(shared_a, shared_b);
    let key = link::net_key(&shared_a).expect("net key");

    let mut na = bind(key);
    let mut nb = bind(key);
    let aa = na.local_addr().expect("addr a");
    let ba = nb.local_addr().expect("addr b");
    na.add_peer(ba).expect("peer a");
    nb.add_peer(aa).expect("peer b");

    let mut la = Link::initiator(&shared_a, &bundle, &b.ident.vk).expect("link a");
    let mut lb = Link::responder(&shared_b, &b.rid, &a.ident.vk).expect("link b");
    println!("compose: αποτύπωμα Β {}", la.peer_fingerprint());
    println!("compose: αποτύπωμα Α {}", lb.peer_fingerprint());

    let texts = ["πρώτο", "δεύτερο με πιο μεγάλο κείμενο", "τρίτο"];
    for t in texts {
        na.send(&la.seal(t).expect("seal")).expect("send");
    }

    let mut got: Vec<String> = Vec::new();
    for round in 0..200u64 {
        na.poll(round, 64);
        for payload in nb.poll(round, 64) {
            got.push(lb.open(&payload).expect("open"));
        }
        if got.len() == texts.len() {
            break;
        }
    }
    assert_eq!(got, texts.to_vec());
    let back = nb
        .send(&lb.seal("απάντηση").expect("seal"))
        .expect("send back");
    let mut reply = String::new();
    for round in 200..400u64 {
        nb.poll(round, 64);
        for payload in na.poll(round, 64) {
            reply = la.open(&payload).expect("open back");
        }
        if !reply.is_empty() {
            break;
        }
    }
    assert_eq!(reply, "απάντηση");
    let _ = back;
    println!(
        "compose: {} μηνύματα πήγαν, μία απάντηση γύρισε, {} βήματα",
        got.len(),
        la.steps()
    );
    println!("compose: όλα εντάξει");
}
