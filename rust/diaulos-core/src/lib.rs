//! Δίαυλος: καθαρός πυρήνας. Χωρίς UI, χωρίς δίκτυο, χωρίς storage.
//! Ό,τι μπαίνει εδώ ελέγχεται σε cargo test ή σε Node, όχι σε συσκευή.
//! Κανόνα: ελληνικά μόνο σε σχόλια και σε str. Ποτέ σε b"..." — αυτά είναι ASCII.

pub mod envelope;
pub mod frame;
pub mod lockout;
