//! Δίαυλος: καθαρός πυρήνας. Χωρίς UI, χωρίς δίκτυο, χωρίς storage.
//! Κανόνας: ελληνικά μόνο σε σχόλια και σε str. Ποτέ σε b"..." — αυτά είναι ASCII.

pub mod alarm;
pub mod envelope;
pub mod frame;
pub mod identity;
pub mod kdf;
pub mod lockout;
pub mod pq;
