//! Δίαυλος: καθαρός πυρήνας. Χωρίς UI, χωρίς δίκτυο, χωρίς storage.
//! Κανόνας: ελληνικά μόνο σε σχόλια και σε str. Ποτέ σε b"..." — αυτά είναι ASCII.

pub mod alarm;
pub mod beacon;
pub mod envelope;
pub mod frame;
pub mod identity;
pub mod invite;
pub mod kdf;
pub mod lan;
pub mod lockout;
pub mod pq;
pub mod ratchet;
pub mod recovery;
pub mod relay;
pub mod safe;
pub mod secret;
pub mod session;
pub mod sim;
pub mod store;
pub mod update;
pub mod vault;
pub mod words;
