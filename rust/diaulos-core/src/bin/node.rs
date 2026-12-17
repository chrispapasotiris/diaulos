//! Headless κόμβος αναμετάδοσης over UDP. Χωρίς UI, χωρίς internet.
//! Δέχεται πλαίσια, τα κρατά στην ουρά με όρια και τα προωθεί στον επόμενο κόμβο.
//! Χρήση: node --bind 127.0.0.1:45100 --peer 127.0.0.1:45101

use diaulos_core::relay::Queue;
use std::net::UdpSocket;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const REPORT_EVERY: usize = 50;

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

fn main() {
    let bind = arg("--bind", "127.0.0.1:45100");
    let peer = arg("--peer", "");
    let per_peer: usize = arg("--per-peer", "64").parse().unwrap_or(64);
    let total: usize = arg("--total", "512").parse().unwrap_or(512);

    let sock = match UdpSocket::bind(&bind) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("node: αποτυχία bind στο {bind}: {e}");
            std::process::exit(1);
        }
    };
    let _ = sock.set_read_timeout(Some(Duration::from_millis(500)));
    println!("node: ακούει στο {bind}, επόμενος '{peer}'");

    let mut q = Queue::new(per_peer, total);
    let mut buf = [0u8; 2048];
    let mut accepted = 0usize;
    let mut rejected = 0usize;
    let mut next_report = REPORT_EVERY;
    let has_peer = !peer.is_empty();

    loop {
        match sock.recv_from(&mut buf) {
            Ok((n, from)) => {
                if n < 8 {
                    rejected += 1;
                    continue;
                }
                let id = u64::from_be_bytes(buf[0..8].try_into().unwrap());
                let hops = if n > 8 { buf[8] } else { 0 };
                match q.offer(id, &from.to_string(), buf[..n].to_vec(), hops, now()) {
                    Ok(true) => {
                        accepted += 1;
                        if has_peer && n > 8 {
                            let mut fwd = buf[..n].to_vec();
                            fwd[8] = hops.saturating_add(1);
                            let _ = sock.send_to(&fwd, &peer);
                        }
                    }
                    Ok(false) => rejected += 1,
                    Err(_) => rejected += 1,
                }
            }
            Err(_) => q.expire(now()),
        }

        let handled = accepted + rejected;
        if handled >= next_report {
            let queued = q.len();
            println!("node: ουρά {queued}, δεκτά {accepted}, απορρίψεις {rejected}");
            next_report = handled + REPORT_EVERY;
        }
    }
}
