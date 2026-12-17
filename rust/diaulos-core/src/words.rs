//! Λεξιλόγιο για φράσεις πρόσβασης. Δεν είναι λίστα diceware: είναι συνθετικό
//! λεξιλόγιο 7776 μοναδικών πενταγράμματων λέξεων που παράγονται από πέντε
//! θέσεις έξι επιλογών η καθεμία. Η εντροπία ανά λέξη είναι ακριβώς log2(7776),
//! ίδια με της diceware, και η αντιστοίχιση δείκτη και λέξης είναι αμφίμονη.
//!
//! Η επιλογή γίνεται με απόρριψη δειγμάτων ώστε να μην υπάρχει μεροληψία modulo.

use rand::rngs::OsRng;
use rand::RngCore;

const C1: [char; 6] = ['π', 'κ', 'τ', 'μ', 'ν', 'σ'];
const V1: [char; 6] = ['α', 'ε', 'ι', 'ο', 'υ', 'ω'];
const C2: [char; 6] = ['λ', 'ρ', 'σ', 'τ', 'ν', 'μ'];
const V2: [char; 6] = ['α', 'ε', 'ι', 'ο', 'υ', 'ω'];
const C3: [char; 6] = ['ς', 'ν', 'λ', 'ρ', 'μ', 'κ'];

pub const LIST_LEN: usize = 7776;
const REJECT_AT: u32 = 62_208; // 8 * 7776, το μεγαλύτερο πολλαπλάσιο κάτω από 65536

pub fn bits(words: usize) -> f64 {
    words as f64 * (LIST_LEN as f64).log2()
}

pub fn word_at(index: usize) -> Result<String, String> {
    if index >= LIST_LEN {
        return Err("δείκτης εκτός λεξιλογίου".to_string());
    }
    let mut n = index;
    let d5 = n % 6;
    n /= 6;
    let d4 = n % 6;
    n /= 6;
    let d3 = n % 6;
    n /= 6;
    let d2 = n % 6;
    n /= 6;
    let d1 = n % 6;
    Ok([C1[d1], V1[d2], C2[d3], V2[d4], C3[d5]].iter().collect())
}

fn slot_index(slot: &[char; 6], c: char) -> Option<usize> {
    slot.iter().position(|x| *x == c)
}

pub fn index_of(word: &str) -> Result<usize, String> {
    let cs: Vec<char> = word.chars().collect();
    if cs.len() != 5 {
        return Err("η λέξη δεν είναι πενταγράμματη".to_string());
    }
    let d1 = slot_index(&C1, cs[0]).ok_or_else(|| "άγνωστο πρώτο σύμφωνο".to_string())?;
    let d2 = slot_index(&V1, cs[1]).ok_or_else(|| "άγνωστο πρώτο φωνήεν".to_string())?;
    let d3 = slot_index(&C2, cs[2]).ok_or_else(|| "άγνωστο μέσο σύμφωνο".to_string())?;
    let d4 = slot_index(&V2, cs[3]).ok_or_else(|| "άγνωστο δεύτερο φωνήεν".to_string())?;
    let d5 = slot_index(&C3, cs[4]).ok_or_else(|| "άγνωστη κατάληξη".to_string())?;
    Ok((((d1 * 6 + d2) * 6 + d3) * 6 + d4) * 6 + d5)
}

fn draw_index() -> usize {
    let mut buf = [0u8; 2];
    loop {
        OsRng.fill_bytes(&mut buf);
        let v = u16::from_be_bytes(buf) as u32;
        if v < REJECT_AT {
            return (v % LIST_LEN as u32) as usize;
        }
    }
}

pub fn phrase(words: usize) -> Result<String, String> {
    if words == 0 || words > 32 {
        return Err("μη υποστηριζόμενο πλήθος λέξεων".to_string());
    }
    let mut out = Vec::with_capacity(words);
    for _ in 0..words {
        out.push(word_at(draw_index())?);
    }
    Ok(out.join(" "))
}

pub fn phrase_bits(phrase: &str) -> f64 {
    bits(phrase.split_whitespace().count())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn list_is_unique_and_complete() {
        let mut seen = HashSet::new();
        for i in 0..LIST_LEN {
            let w = word_at(i).unwrap();
            assert!(seen.insert(w.clone()), "διπλότυπο στον δείκτη {i}");
            assert_eq!(index_of(&w).unwrap(), i);
        }
        assert_eq!(seen.len(), LIST_LEN);
    }

    #[test]
    fn bounds_rejected() {
        assert!(word_at(LIST_LEN).is_err());
        assert!(index_of("παλα").is_err());
        assert!(index_of("χχααα").is_err());
        assert!(phrase(0).is_err());
        assert!(phrase(33).is_err());
    }

    #[test]
    fn entropy_is_exact() {
        assert!(bits(6) > 77.0 && bits(6) < 78.0);
        assert!(bits(7) > 90.0);
        let p = phrase(6).unwrap();
        assert_eq!(p.split_whitespace().count(), 6);
        assert!(phrase_bits(&p) > 77.0);
    }

    #[test]
    fn phrases_differ_and_words_are_valid() {
        let a = phrase(6).unwrap();
        let b = phrase(6).unwrap();
        assert_ne!(a, b);
        for w in a.split_whitespace() {
            assert!(index_of(w).is_ok());
        }
    }
}
