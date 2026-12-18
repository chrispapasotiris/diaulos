//! Δύο κόμβοι από άκρη σε άκρη: υπογεγραμμένο Hello, κανάλι ζεύγους,
//! διαμοίραση μυστικού ομάδας, μετά κλειδί ομάδας για τα πλαίσια.

use diaulos_core::lan::LanNode;
use diaulos_core::link::{self, Endpoint, Link};
use std::net::SocketAddr;

fn bind(key: [u8; 32]) -> LanNode {
    let a: SocketAddr = "127.0.0.1:0".parse().unwrap();
    LanNode::bind(a, key).expect("bind")
}

fn main() {
    let a = Endpoint::new(1).expect("a");
    let b = Endpoint::new(1).expect("b");
    let bundle = b.bundle().expect("bundle");
    let (hello, sa) = link::hello(&bundle, &b.ident.vk, &a.ident).expect("hello");
    let (sb, initiator_vk) =
        link::answer(&hello, &b.rid, &b.fingerprint().expect("fp")).expect("answer");
    assert_eq!(sa, sb);
    assert_eq!(initiator_vk, a.ident.vk);

    let mut la = Link::initiator(&sa, &bundle, &b.ident.vk).expect("link a");
    let mut lb = Link::responder(&sb, &b.rid, &initiator_vk).expect("link b");
    println!("compose: ο Β βλέπει {}", lb.peer_fingerprint());
    println!("compose: ο Α βλέπει {}", la.peer_fingerprint());

    let boot = link::link_key(&sa).expect("link key");
    let mut ba = bind(boot);
    let mut bb = bind(boot);
    let aa = ba.local_addr().expect("aa");
    let ab = bb.local_addr().expect("ab");
    ba.add_peer(ab).expect("peer");
    bb.add_peer(aa).expect("peer");

    let secret = link::new_group_secret();
    ba.send(&la.seal_group_secret(&secret, "παρέα").expect("seal secret"))
        .expect("send");
    let mut got: Option<([u8; 32], String)> = None;
    for r in 0..200u64 {
        ba.poll(r, 64);
        for p in bb.poll(r, 64) {
            got = Some(lb.open_group_secret(&p).expect("open secret"));
        }
        if got.is_some() {
            break;
        }
    }
    let (secret_b, group_id) = got.expect("δεν έφτασε το μυστικό");
    assert_eq!(secret_b, secret);
    let gk = link::group_key(&secret, &group_id).expect("group key");
    assert_eq!(gk, link::group_key(&secret_b, &group_id).unwrap());
    println!("compose: κλειδί ομάδας συμφωνήθηκε για '{group_id}'");

    let mut na = bind(gk);
    let mut nb = bind(gk);
    let naa = na.local_addr().expect("naa");
    let nba = nb.local_addr().expect("nba");
    na.add_peer(nba).expect("peer");
    nb.add_peer(naa).expect("peer");

    let texts = ["πρώτο", "δεύτερο με πιο μεγάλο κείμενο", "τρίτο"];
    for t in texts {
        na.send(&la.seal(t).expect("seal")).expect("send");
    }
    let mut out: Vec<String> = Vec::new();
    for r in 0..300u64 {
        na.poll(r, 64);
        for p in nb.poll(r, 64) {
            out.push(lb.open(&p).expect("open"));
        }
        if out.len() == texts.len() {
            break;
        }
    }
    assert_eq!(out, texts.to_vec());

    nb.send(&lb.seal("απάντηση").expect("seal"))
        .expect("send back");
    let mut reply = String::new();
    for r in 300..600u64 {
        nb.poll(r, 64);
        for p in na.poll(r, 64) {
            reply = la.open(&p).expect("open back");
        }
        if !reply.is_empty() {
            break;
        }
    }
    assert_eq!(reply, "απάντηση");
    println!(
        "compose: {} μηνύματα, μία απάντηση, {} βήματα",
        out.len(),
        la.steps()
    );
    println!("compose: όλα εντάξει");
}
