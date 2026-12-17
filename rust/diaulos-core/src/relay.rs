//! Ουρά αναμετάδοσης: κρατά κρυπτογραφημένα πλαίσια για άλλους κόμβους.
//! Όρια σε χρόνο ζωής, διπλότυπα, ανά peer και συνολικά, ώστε η μνήμη
//! να μη γίνεται όπλο εναντίον του κόμβου.

use std::collections::{HashMap, HashSet, VecDeque};

pub const TTL: u64 = 600;
pub const MAX_HOPS: u8 = 7;
const SEEN_CAP: usize = 4096;

pub struct Item {
    pub id: u64,
    pub peer: String,
    pub bytes: Vec<u8>,
    pub born: u64,
    pub hops: u8,
}

pub struct Queue {
    items: HashMap<u64, Item>,
    seen: HashSet<u64>,
    order: VecDeque<u64>,
    per_peer: usize,
    total: usize,
}

impl Queue {
    pub fn new(per_peer: usize, total: usize) -> Self {
        Self {
            items: HashMap::new(),
            seen: HashSet::new(),
            order: VecDeque::new(),
            per_peer,
            total,
        }
    }

    pub fn expire(&mut self, now: u64) {
        self.items.retain(|_, i| now.saturating_sub(i.born) < TTL);
        while self.order.len() > SEEN_CAP {
            if let Some(old) = self.order.pop_front() {
                self.seen.remove(&old);
            }
        }
    }

    pub fn offer(
        &mut self,
        id: u64,
        peer: &str,
        bytes: Vec<u8>,
        hops: u8,
        now: u64,
    ) -> Result<bool, String> {
        self.expire(now);
        if self.seen.contains(&id) {
            return Ok(false);
        }
        if hops > MAX_HOPS {
            return Err("ξεπέρασε το όριο hops".to_string());
        }
        if self.items.len() >= self.total {
            return Err("η ουρά γέμισε".to_string());
        }
        if self.items.values().filter(|i| i.peer == peer).count() >= self.per_peer {
            return Err("όριο ανά peer".to_string());
        }
        self.items.insert(
            id,
            Item {
                id,
                peer: peer.to_string(),
                bytes,
                born: now,
                hops,
            },
        );
        self.seen.insert(id);
        self.order.push_back(id);
        Ok(true)
    }

    pub fn due(&self, now: u64) -> Vec<u64> {
        let mut v: Vec<u64> = self
            .items
            .values()
            .filter(|i| now.saturating_sub(i.born) < TTL)
            .map(|i| i.id)
            .collect();
        v.sort_unstable();
        v
    }

    pub fn get(&self, id: u64) -> Option<&Item> {
        self.items.get(&id)
    }

    pub fn ack(&mut self, id: u64) -> bool {
        self.items.remove(&id).is_some()
    }

    pub fn len(&self) -> usize {
        self.items.len()
    }

    pub fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dedup_same_id() {
        let mut q = Queue::new(8, 32);
        assert!(q.offer(1, "a", vec![1], 0, 0).unwrap());
        assert!(!q.offer(1, "a", vec![1], 0, 1).unwrap());
        assert_eq!(q.len(), 1);
    }

    #[test]
    fn per_peer_and_total_caps() {
        let mut q = Queue::new(2, 3);
        q.offer(1, "a", vec![1], 0, 0).unwrap();
        q.offer(2, "a", vec![1], 0, 0).unwrap();
        assert!(q.offer(3, "a", vec![1], 0, 0).is_err());
        q.offer(4, "b", vec![1], 0, 0).unwrap();
        assert!(q.offer(5, "c", vec![1], 0, 0).is_err());
    }

    #[test]
    fn ttl_and_ack() {
        let mut q = Queue::new(8, 32);
        q.offer(1, "a", vec![1], 0, 0).unwrap();
        assert_eq!(q.due(TTL - 1), vec![1]);
        assert!(q.due(TTL).is_empty());
        q.expire(TTL);
        assert!(q.is_empty());
        q.offer(2, "a", vec![1], 0, TTL).unwrap();
        assert!(q.ack(2));
        assert!(!q.ack(2));
    }

    #[test]
    fn hop_limit() {
        let mut q = Queue::new(8, 32);
        assert!(q.offer(1, "a", vec![1], MAX_HOPS + 1, 0).is_err());
    }
}
