//! Τρέχει πραγματική τοπολογία τριών κόμβων σε loopback, χωρίς root.
//! Ο πρώτος στέλνει, ο δεύτερος προωθεί, ο τρίτος παραλαμβάνει.

use diaulos_core::lan::LanNode;
use std::net::SocketAddr;

fn loop_node() -> LanNode {
    let a: SocketAddr = "127.0.0.1:0".parse().unwrap();
    LanNode::bind(a).expect("bind")
}

fn main() {
    let mut a = loop_node();
    let mut b = loop_node();
    let mut c = loop_node();
    let aa = a.local_addr().expect("addr a");
    let ba = b.local_addr().expect("addr b");
    let ca = c.local_addr().expect("addr c");
    a.add_peer(ba).expect("a->b");
    b.add_peer(aa).expect("b->a");
    b.add_peer(ca).expect("b->c");
    c.add_peer(ba).expect("c->b");
    println!("topology: {aa} -> {ba} -> {ca}");

    let sizes = [40usize, 300, 900, 1500, 4000];
    for (i, size) in sizes.iter().enumerate() {
        let payload = vec![(i as u8) + 1; *size];
        a.send(&payload).expect("send");
    }

    let mut got: Vec<Vec<u8>> = Vec::new();
    for round in 0..200u64 {
        a.poll(round, 64);
        b.poll(round, 64);
        got.extend(c.poll(round, 64));
        if got.len() == sizes.len() {
            break;
        }
    }

    let sa = a.stats();
    let sb = b.stats();
    let sc = c.stats();
    println!(
        "topology: απεστάλησαν {}, παρελήφθησαν {}",
        sizes.len(),
        got.len()
    );
    println!(
        "topology: κόμβος Β προώθησε {} πλαίσια, απέριψε {}",
        sb.forwarded, sb.dropped
    );
    println!(
        "topology: κόμβος Γ ολοκλήρωσε {} μηνύματα, απέριψε {}",
        sc.completed, sc.dropped
    );
    assert_eq!(got.len(), sizes.len(), "δεν έφτασαν όλα τα μηνύματα");
    for (i, size) in sizes.iter().enumerate() {
        assert_eq!(got[i].len(), *size, "λάθος μήκος στο μήνυμα {i}");
    }
    assert_eq!(sa.completed, 0, "ο αποστολέας πήρε το δικό του μήνυμα");
    println!("topology: όλα εντάξει");
}
