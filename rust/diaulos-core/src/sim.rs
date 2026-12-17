//! Προσομοίωση πολυ-hop αναμετάδοσης χωρίς δίκτυο και χωρίς root.
//! Ντετερμινιστική γεννήτρια ώστε το ίδιο σπόρος να δίνει ίδιο αποτέλεσμα.

use crate::relay::Queue;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Report {
    pub delivered: usize,
    pub dropped: usize,
    pub suppressed: usize,
    pub max_hops: u8,
}

fn next(state: &mut u64) -> u64 {
    let mut x = *state;
    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;
    *state = x;
    x
}

pub fn run(nodes: usize, messages: usize, loss_pct: u64, seed: u64) -> Report {
    let hops = nodes.saturating_sub(1).min(crate::relay::MAX_HOPS as usize) as u8;
    let mut rng = if seed == 0 { 0x9e3779b97f4a7c15 } else { seed };
    let mut queues: Vec<Queue> = (0..nodes).map(|_| Queue::new(64, 512)).collect();
    let mut delivered = 0;
    let mut dropped = 0;
    let mut suppressed = 0;

    for m in 0..messages {
        let id = m as u64 + 1;
        let mut alive = true;
        for hop in 0..hops as usize {
            if loss_pct > 0 && next(&mut rng) % 100 < loss_pct {
                alive = false;
                dropped += 1;
                break;
            }
            let accepted = queues[hop + 1]
                .offer(id, "prev", vec![0u8; 8], hop as u8 + 1, m as u64)
                .unwrap_or(false);
            if !accepted {
                suppressed += 1;
            }
            let again = queues[hop + 1]
                .offer(id, "prev", vec![0u8; 8], hop as u8 + 1, m as u64)
                .unwrap_or(false);
            if !again {
                suppressed += 1;
            }
        }
        if alive {
            delivered += 1;
        }
    }

    Report {
        delivered,
        dropped,
        suppressed,
        max_hops: hops,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lossless_delivers_everything() {
        let r = run(4, 50, 0, 7);
        assert_eq!(r.delivered, 50);
        assert_eq!(r.dropped, 0);
        assert_eq!(r.max_hops, 3);
        assert!(r.suppressed > 0);
    }

    #[test]
    fn deterministic() {
        assert_eq!(run(5, 40, 20, 99), run(5, 40, 20, 99));
    }

    #[test]
    fn lossy_loses_some_not_all() {
        let r = run(6, 200, 30, 1234);
        assert!(r.dropped > 0);
        assert!(r.delivered > 0);
        assert_eq!(r.delivered + r.dropped, 200);
    }

    #[test]
    fn single_node_no_hops() {
        let r = run(1, 10, 0, 1);
        assert_eq!(r.max_hops, 0);
        assert_eq!(r.delivered, 10);
    }
}
