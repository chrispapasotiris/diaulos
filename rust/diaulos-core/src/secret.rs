//! Μυστικά δεν εμφανίζονται ποτέ σε Debug, log ή μήνυμα σφάλματος.
//! Το Zeroizing σβήνει τη μνήμη όταν το αντικείμενο φύγει από τη ζωή.

use std::fmt;
use zeroize::Zeroizing;

pub struct Secret(Zeroizing<Vec<u8>>);

impl Secret {
    pub fn new(bytes: Vec<u8>) -> Self {
        Self(Zeroizing::new(bytes))
    }
    pub fn expose(&self) -> &[u8] {
        &self.0
    }
    pub fn len(&self) -> usize {
        self.0.len()
    }
    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }
}

impl fmt::Debug for Secret {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Secret([REDACTED {} bytes])", self.0.len())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn debug_never_leaks() {
        let s = Secret::new(vec![0xde, 0xad, 0xbe, 0xef]);
        let shown = format!("{s:?}");
        assert!(shown.contains("REDACTED"));
        assert!(!shown.contains("dead"));
        assert!(!shown.contains("222"));
    }

    #[test]
    fn expose_and_len() {
        let s = Secret::new(vec![1, 2, 3]);
        assert_eq!(s.len(), 3);
        assert_eq!(s.expose(), &[1, 2, 3]);
        assert!(!s.is_empty());
    }
}
