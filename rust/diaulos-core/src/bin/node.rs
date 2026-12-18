//! Headless κόμβος τοπικού δικτύου. Μόνο ιδιωτικές διευθύνσεις.
//! Το κλειδί ομάδας δίνεται σε hex 64 χαρακτήρων και προέρχεται από τη ζεύξη.
//! Χρήση: node --bind 192.168.1.5:45100 --peer 192.168.1.6:45100 --key <64 hex>

use diaulos_core::lan::LanNode;
use std::net::SocketAddr;
use std::time::{SystemTime, UNIX_EPOCH};

const REPORT_EVERY: u64 = 50;

fn arg(name: &str, default: &str) -> String {
    let args: Vec<String> = std::env::args().collect();
    for (i, a) in args.iter().enumerate() {
        if a == name {
            if let Some(v) = args.get(i + 1) {
                return v.clone();
            }
        }
    }
    default.to_string()
}

fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |d| d.as_secs())
}

fn parse_addr(s: &str) -> SocketAddr {
    match s.parse() {
        Ok(a) => a,
        Err(e) => {
            eprintln!("node: κακή διεύθυνση {s}: {e}");
            std::process::exit(1);
        }
    }
}

fn parse_key(s: &str) -> [u8; 32] {
    if s.len() != 64 {
        eprintln!("node: το κλειδί ομάδας θέλει 64 hex χαρακτήρες");
        std::process::exit(1);
    }
    let mut k = [0u8; 32];
    for i in 0..32 {
        match u8::from_str_radix(&s[i * 2..i * 2 + 2], 16) {
            Ok(b) => k[i] = b,
            Err(_) => {
                eprintln!("node: κακό hex στο κλειδί");
                std::process::exit(1);
            }
        }
    }
    k
}

fn main() {
    let bind = parse_addr(&arg("--bind", "127.0.0.1:45100"));
    let peer = arg("--peer", "");
    let key = arg("--key", "");
    if key.is_empty() {
        eprintln!("node: λείπει --key, δεν υπάρχει ανώνυμη είσοδος στο δίκτυο");
        std::process::exit(1);
    }
    let mut node = match LanNode::bind(bind, parse_key(&key)) {
        Ok(n) => n,
        Err(e) => {
            eprintln!("node: {e}");
            std::process::exit(1);
        }
    };
    if !peer.is_empty() {
        if let Err(e) = node.add_peer(parse_addr(&peer)) {
            eprintln!("node: {e}");
            std::process::exit(1);
        }
    }
    println!(
        "node: ακούει στο {}, ουρά {}",
        node.local_addr().map(|a| a.to_string()).unwrap_or_default(),
        node.queued()
    );

    let mut handled = 0u64;
    let mut next_report = REPORT_EVERY;
    loop {
        let got = node.poll(now(), 128);
        for msg in &got {
            println!("node: ολοκληρώθηκε μήνυμα {} bytes", msg.len());
        }
        let _ = node.flush(now());
        handled += got.len() as u64;
        if handled >= next_report {
            let s = node.stats();
            println!(
                "node: λήψη {}, προώθηση {}, απορρίψεις {}, ολοκληρωμένα {}",
                s.received, s.forwarded, s.dropped, s.completed
            );
            next_report = handled + REPORT_EVERY;
        }
    }
}
