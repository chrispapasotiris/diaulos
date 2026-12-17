//! Headless κόμβος τοπικού δικτύου. Μόνο ιδιωτικές διευθύνσεις.
//! Χρήση: node --bind 192.168.1.5:45100 --peer 192.168.1.6:45100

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

fn parse(s: &str) -> SocketAddr {
    match s.parse() {
        Ok(a) => a,
        Err(e) => {
            eprintln!("node: κακή διεύθυνση {s}: {e}");
            std::process::exit(1);
        }
    }
}

fn main() {
    let bind = parse(&arg("--bind", "127.0.0.1:45100"));
    let peer = arg("--peer", "");
    let mut node = match LanNode::bind(bind) {
        Ok(n) => n,
        Err(e) => {
            eprintln!("node: {e}");
            std::process::exit(1);
        }
    };
    if !peer.is_empty() {
        if let Err(e) = node.add_peer(parse(&peer)) {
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
