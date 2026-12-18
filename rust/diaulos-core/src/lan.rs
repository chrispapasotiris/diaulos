//! Μεταφορά σε τοπικό δίκτυο, μόνο ιδιωτικές διευθύνσεις RFC1918 και loopback.
//!
//! Κάθε datagram είναι hops, MAC και πλαίσιο σταθερού μεγέθους. Το MAC γίνεται
//! με κλειδί ομάδας που μοιράζεται στη ζεύξη, οπότε κανείς χωρίς το κλειδί δεν
//! μπορεί να εγχύσει ούτε να προκαλέσει προώθηση. Δέχονται πακέτα μόνο από
//! κόμβους της λίστας, και η επικύρωση της κεφαλίδας γίνεται πριν την προώθηση.
//!
//! Η ουρά κρατά μηνύματα όσο δεν υπάρχει κόμβος. Διαγραφή γίνεται μόνο αφού
//! τουλάχιστον μία αποστολή πετύχει.

use crate::frame::{self, Reassembler, FRAME};
use crate::relay::{Queue, MAX_HOPS};
use hmac::{Hmac, Mac};
use rand::rngs::OsRng;
use rand::RngCore;
use sha2::Sha256;
use std::collections::{HashSet, VecDeque};
use std::net::{IpAddr, SocketAddr, UdpSocket};
use std::time::Duration;

pub const MAC_LEN: usize = 16;
pub const DATAGRAM: usize = 1 + MAC_LEN + FRAME;
const SEEN_CAP: usize = 4096;

type HmacSha256 = Hmac<Sha256>;

pub fn is_private(ip: IpAddr) -> bool {
    match ip {
        IpAddr::V4(v4) => {
            if v4.is_loopback() {
                return true;
            }
            if v4.is_unspecified() || v4.is_multicast() || v4.is_broadcast() {
                return false;
            }
            let o = v4.octets();
            o[0] == 10 || (o[0] == 172 && (16..=31).contains(&o[1])) || (o[0] == 192 && o[1] == 168)
        }
        IpAddr::V6(v6) => v6.is_loopback(),
    }
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Stats {
    pub frames_sent: usize,
    pub packets_sent: usize,
    pub received: usize,
    pub forwarded: usize,
    pub dropped: usize,
    pub completed: usize,
}

pub struct LanNode {
    sock: UdpSocket,
    net_key: [u8; 32],
    peers: Vec<SocketAddr>,
    re: Reassembler,
    seen: HashSet<(u64, u16)>,
    order: VecDeque<(u64, u16)>,
    queue: Queue,
    stats: Stats,
}

fn random_id() -> u64 {
    let mut b = [0u8; 8];
    OsRng.fill_bytes(&mut b);
    u64::from_be_bytes(b)
}

impl LanNode {
    pub fn bind(addr: SocketAddr, net_key: [u8; 32]) -> Result<Self, String> {
        if !is_private(addr.ip()) {
            return Err("μη ιδιωτική διεύθυνση δέσμευσης".to_string());
        }
        let sock = UdpSocket::bind(addr).map_err(|e| e.to_string())?;
        sock.set_read_timeout(Some(Duration::from_millis(20)))
            .map_err(|e| e.to_string())?;
        Ok(Self {
            sock,
            net_key,
            peers: Vec::new(),
            re: Reassembler::new(),
            seen: HashSet::new(),
            order: VecDeque::new(),
            queue: Queue::new(64, 512),
            stats: Stats::default(),
        })
    }

    pub fn local_addr(&self) -> Result<SocketAddr, String> {
        self.sock.local_addr().map_err(|e| e.to_string())
    }

    pub fn add_peer(&mut self, addr: SocketAddr) -> Result<(), String> {
        if !is_private(addr.ip()) {
            return Err("μη ιδιωτικός κόμβος".to_string());
        }
        if !self.peers.contains(&addr) {
            self.peers.push(addr);
        }
        Ok(())
    }

    pub fn stats(&self) -> Stats {
        self.stats.clone()
    }

    pub fn queued(&self) -> usize {
        self.queue.len()
    }

    fn tag(&self, hops: u8, f: &[u8; FRAME]) -> Result<[u8; MAC_LEN], String> {
        let mut mac =
            <HmacSha256 as Mac>::new_from_slice(&self.net_key).map_err(|e| e.to_string())?;
        mac.update(&[hops]);
        mac.update(f);
        let out = mac.finalize().into_bytes();
        let mut t = [0u8; MAC_LEN];
        t.copy_from_slice(&out[..MAC_LEN]);
        Ok(t)
    }

    fn remember(&mut self, key: (u64, u16)) {
        self.seen.insert(key);
        self.order.push_back(key);
        while self.order.len() > SEEN_CAP {
            if let Some(old) = self.order.pop_front() {
                self.seen.remove(&old);
            }
        }
    }

    fn emit(&mut self, hops: u8, f: &[u8; FRAME]) -> usize {
        let t = match self.tag(hops, f) {
            Ok(t) => t,
            Err(_) => return 0,
        };
        let mut d = [0u8; DATAGRAM];
        d[0] = hops;
        d[1..1 + MAC_LEN].copy_from_slice(&t);
        d[1 + MAC_LEN..].copy_from_slice(f);
        let mut ok = 0;
        for p in &self.peers {
            if self.sock.send_to(&d, p).is_ok() {
                ok += 1;
            }
        }
        self.stats.frames_sent += 1;
        self.stats.packets_sent += ok;
        ok
    }

    pub fn send(&mut self, payload: &[u8]) -> Result<u64, String> {
        if self.peers.is_empty() {
            return Err("κανένας κόμβος, βάλε το στην ουρά".to_string());
        }
        let id = random_id();
        let frames = frame::split(id, payload)?;
        for f in &frames {
            let idx = u16::from_be_bytes(f[8..10].try_into().unwrap());
            self.remember((id, idx));
            self.emit(0, f);
        }
        Ok(id)
    }

    pub fn stash(&mut self, id: u64, payload: Vec<u8>, now: u64) -> Result<bool, String> {
        self.queue.offer(id, "lan", payload, 0, now)
    }

    pub fn flush(&mut self, now: u64) -> Result<usize, String> {
        if self.peers.is_empty() {
            return Ok(0);
        }
        let mut n = 0;
        for id in self.queue.due(now) {
            let data = match self.queue.get(id) {
                Some(item) => item.bytes.clone(),
                None => continue,
            };
            let frames = frame::split(id, &data)?;
            let mut delivered = 0;
            for f in &frames {
                let idx = u16::from_be_bytes(f[8..10].try_into().unwrap());
                self.remember((id, idx));
                delivered += self.emit(0, f);
            }
            if delivered > 0 {
                self.queue.ack(id);
                n += 1;
            }
        }
        Ok(n)
    }

    pub fn poll(&mut self, now: u64, budget: usize) -> Vec<Vec<u8>> {
        let mut out = Vec::new();
        let mut buf = [0u8; DATAGRAM + 64];
        for _ in 0..budget {
            let (n, from) = match self.sock.recv_from(&mut buf) {
                Ok(v) => v,
                Err(_) => break,
            };
            if n != DATAGRAM || !self.peers.contains(&from) {
                self.stats.dropped += 1;
                continue;
            }
            let hops = buf[0];
            if hops > MAX_HOPS {
                self.stats.dropped += 1;
                continue;
            }
            let mut f = [0u8; FRAME];
            f.copy_from_slice(&buf[1 + MAC_LEN..1 + MAC_LEN + FRAME]);
            let expect = match self.tag(hops, &f) {
                Ok(t) => t,
                Err(_) => {
                    self.stats.dropped += 1;
                    continue;
                }
            };
            let mut diff = 0u8;
            for (a, b) in expect.iter().zip(buf[1..1 + MAC_LEN].iter()) {
                diff |= a ^ b;
            }
            if diff != 0 {
                self.stats.dropped += 1;
                continue;
            }
            let (id, idx, _, _) = match frame::header(&f) {
                Ok(v) => v,
                Err(_) => {
                    self.stats.dropped += 1;
                    continue;
                }
            };
            if self.seen.contains(&(id, idx as u16)) {
                self.stats.dropped += 1;
                continue;
            }
            self.remember((id, idx as u16));
            self.stats.received += 1;
            if hops < MAX_HOPS {
                self.emit(hops + 1, &f);
                self.stats.forwarded += 1;
            }
            match self.re.push(&f, now) {
                Ok(Some(msg)) => {
                    self.stats.completed += 1;
                    out.push(msg);
                }
                Ok(None) => {}
                Err(_) => self.stats.dropped += 1,
            }
        }
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const KEY: [u8; 32] = [9u8; 32];

    fn addr(s: &str) -> SocketAddr {
        s.parse().unwrap()
    }

    fn node() -> LanNode {
        LanNode::bind(addr("127.0.0.1:0"), KEY).unwrap()
    }

    fn drive(nodes: &mut [&mut LanNode], rounds: usize) -> Vec<Vec<Vec<u8>>> {
        let mut got: Vec<Vec<Vec<u8>>> = nodes.iter().map(|_| Vec::new()).collect();
        for r in 0..rounds {
            for i in 0..nodes.len() {
                let out = nodes[i].poll(r as u64, 64);
                got[i].extend(out);
            }
        }
        got
    }

    #[test]
    fn only_private_addresses() {
        for good in [
            "10.0.0.1",
            "172.16.0.1",
            "172.31.255.9",
            "192.168.1.5",
            "127.0.0.1",
        ] {
            assert!(is_private(addr(&format!("{good}:1")).ip()), "{good}");
        }
        for bad in [
            "8.8.8.8",
            "172.32.0.1",
            "169.254.1.1",
            "0.0.0.0",
            "224.0.0.1",
        ] {
            assert!(!is_private(addr(&format!("{bad}:1")).ip()), "{bad}");
        }
        assert!(LanNode::bind(addr("8.8.8.8:0"), KEY).is_err());
    }

    #[test]
    fn two_nodes_exchange() {
        let mut a = node();
        let mut b = node();
        let ba = b.local_addr().unwrap();
        let aa = a.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        b.add_peer(aa).unwrap();
        a.send(b"geia sou lan").unwrap();
        let got = drive(&mut [&mut a, &mut b], 30);
        assert_eq!(got[1].len(), 1);
        assert_eq!(got[1][0], b"geia sou lan".to_vec());
    }

    #[test]
    fn three_node_line_forwards() {
        let mut a = node();
        let mut b = node();
        let mut c = node();
        let aa = a.local_addr().unwrap();
        let ba = b.local_addr().unwrap();
        let ca = c.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        b.add_peer(aa).unwrap();
        b.add_peer(ca).unwrap();
        c.add_peer(ba).unwrap();
        a.send(&vec![7u8; 1500]).unwrap();
        let got = drive(&mut [&mut a, &mut b, &mut c], 60);
        assert_eq!(got[2].len(), 1);
        assert_eq!(got[2][0].len(), 1500);
        assert_eq!(got[0].len(), 0);
    }

    #[test]
    fn wrong_group_key_rejected() {
        let mut a = node();
        let mut b = LanNode::bind(addr("127.0.0.1:0"), [1u8; 32]).unwrap();
        let ba = b.local_addr().unwrap();
        let aa = a.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        b.add_peer(aa).unwrap();
        a.send(b"mystiko").unwrap();
        let got = drive(&mut [&mut a, &mut b], 30);
        assert!(got[1].is_empty());
        assert!(b.stats().dropped > 0);
    }

    #[test]
    fn unknown_source_rejected() {
        let mut a = node();
        let mut b = node();
        let mut stranger = node();
        let aa = a.local_addr().unwrap();
        let ba = b.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        b.add_peer(aa).unwrap();
        stranger.add_peer(aa).unwrap();
        stranger.send(b"injection").unwrap();
        let got = drive(&mut [&mut a, &mut b, &mut stranger], 30);
        assert!(got[0].is_empty());
        assert!(a.stats().dropped > 0);
    }

    #[test]
    fn flush_keeps_message_without_peer() {
        let mut a = node();
        a.stash(42, b"argotera".to_vec(), 0).unwrap();
        assert_eq!(a.flush(1).unwrap(), 0);
        assert_eq!(a.queued(), 1);
        let mut b = node();
        let ba = b.local_addr().unwrap();
        let aa = a.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        b.add_peer(aa).unwrap();
        assert_eq!(a.flush(2).unwrap(), 1);
        assert_eq!(a.queued(), 0);
        let got = drive(&mut [&mut a, &mut b], 30);
        assert_eq!(got[1].len(), 1);
        assert_eq!(got[1][0], b"argotera".to_vec());
    }

    #[test]
    fn send_without_peer_refuses() {
        let mut a = node();
        assert!(a.send(b"x").is_err());
        assert!(a.send(&vec![0u8; 70_000]).is_err());
    }

    #[test]
    fn counters_separate_frames_and_packets() {
        let mut a = node();
        let b = node();
        let c = node();
        let ba = b.local_addr().unwrap();
        let ca = c.local_addr().unwrap();
        a.add_peer(ba).unwrap();
        a.add_peer(ca).unwrap();
        a.send(b"x").unwrap();
        let s = a.stats();
        assert_eq!(s.frames_sent, 1);
        assert_eq!(s.packets_sent, 2);
    }
}
