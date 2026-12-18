//! Σκλήρυνση εντροπίας. Ο θόρυβος αισθητήρων **ανακατεύεται**, ποτέ δεν
//! αντικαθιστά το λειτουργικό. Κρατάμε μόνο τα δύο χαμηλά bits κάθε δείγματος,
//! όπου ζει ο θερμικός θόρυβος του ADC, και πετάμε τα ψηλά, όπου ζει το σήμα
//! που μπορεί να προβλέψει ένας αντίπαλος στο ίδιο δωμάτιο.
//!
//! Αν ο αισθητήρας είναι χαλασμένος, σταθερός ή μηδενικός, η ασφάλεια μένει
//! ακριβώς αυτή του λειτουργικού. Τα ωμά δείγματα δεν αποθηκεύονται πουθενά.

use crate::kdf;
use rand::rngs::OsRng;
use rand::RngCore;
use zeroize::Zeroizing;

const INFO: &[u8] = b"DIAULOS-ENTROPY-v1";
const SALT_OS: &[u8] = b"DIAULOS-OS";
const SALT_SENSOR: &[u8] = b"DIAULOS-SENSOR";
const MIN_SAMPLES: usize = 256;
const MIN_DISTINCT: usize = 8;

/// Δύο χαμηλά bits ανά δείγμα, πακεταρισμένα. Τα ψηλά έξι απορρίπτονται.
pub fn extract_lsb(samples: &[u8]) -> Zeroizing<Vec<u8>> {
    let mut out = Zeroizing::new(Vec::with_capacity(samples.len() / 4 + 1));
    let mut acc = 0u8;
    let mut n = 0u8;
    for &s in samples {
        acc = (acc << 2) | (s & 0x03);
        n += 1;
        if n == 4 {
            out.push(acc);
            acc = 0;
            n = 0;
        }
    }
    if n > 0 {
        out.push(acc << (2 * (4 - n)));
    }
    out
}

/// Έλεγχος ότι ο θόρυβος δεν είναι σταθερός ή εκφυλισμένος.
/// Δεν είναι εκτίμηση min-entropy, είναι φίλτρο για χαλασμένο αισθητήρα.
pub fn usable(samples: &[u8]) -> bool {
    if samples.len() < MIN_SAMPLES {
        return false;
    }
    let mut counts = [0usize; 256];
    for &s in samples {
        counts[s as usize] += 1;
    }
    let distinct = counts.iter().filter(|&&c| c > 0).count();
    let max = *counts.iter().max().unwrap_or(&0);
    distinct >= MIN_DISTINCT && max * 2 < samples.len()
}

fn os_seed() -> Zeroizing<[u8; 32]> {
    let mut b = Zeroizing::new([0u8; 32]);
    OsRng.fill_bytes(&mut *b);
    b
}

/// Καθαρή συνάρτηση για έλεγχο: ίδιο seed, ίδιος θόρυβος, ίδιο αποτέλεσμα.
pub fn mix(seed: &[u8; 32], noise: Option<&[u8]>) -> Zeroizing<[u8; 32]> {
    match noise {
        Some(n) if usable(n) => {
            let lsb = extract_lsb(n);
            let mut material = Zeroizing::new(Vec::with_capacity(32 + lsb.len()));
            material.extend_from_slice(seed);
            material.extend_from_slice(&lsb);
            let out = kdf::derive32(&material, SALT_SENSOR, INFO).expect("kdf");
            Zeroizing::new(out)
        }
        _ => {
            let out = kdf::derive32(seed, SALT_OS, INFO).expect("kdf");
            Zeroizing::new(out)
        }
    }
}

/// Παραγωγή υλικού κλειδιού. Πάντα ξεκινά από το λειτουργικό.
pub fn hardened(noise: Option<&[u8]>) -> Zeroizing<[u8; 32]> {
    mix(&os_seed(), noise)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn varied() -> Vec<u8> {
        (0..4096).map(|i| (i % 251) as u8).collect()
    }

    #[test]
    fn high_bits_are_discarded() {
        let a = varied();
        let b: Vec<u8> = a.iter().map(|x| x | 0xFC).collect();
        assert_eq!(*extract_lsb(&a), *extract_lsb(&b));
    }

    #[test]
    fn degenerate_noise_rejected() {
        assert!(!usable(&[0u8; 4096]));
        assert!(!usable(&[0x40u8; 4096]));
        assert!(!usable(&[1, 2, 3]));
        let mut biased = vec![0u8; 4096];
        for (i, b) in biased.iter_mut().enumerate().take(100) {
            *b = (i % 9) as u8;
        }
        assert!(!usable(&biased));
        assert!(usable(&varied()));
    }

    #[test]
    fn constant_noise_never_replaces_os() {
        let seed = [7u8; 32];
        assert_eq!(*mix(&seed, Some(&[0x40u8; 4096])), *mix(&seed, None));
        assert_eq!(*mix(&seed, Some(&[])), *mix(&seed, None));
    }

    #[test]
    fn good_noise_changes_output() {
        let seed = [7u8; 32];
        assert_ne!(*mix(&seed, Some(&varied())), *mix(&seed, None));
    }

    #[test]
    fn os_seed_still_dominates() {
        let n = varied();
        assert_ne!(*mix(&[1u8; 32], Some(&n)), *mix(&[2u8; 32], Some(&n)));
    }

    #[test]
    fn hardened_is_fresh_each_call() {
        assert_ne!(*hardened(None), *hardened(None));
        assert_ne!(*hardened(Some(&varied())), *hardened(Some(&varied())));
        assert_eq!(hardened(None).len(), 32);
    }
}
