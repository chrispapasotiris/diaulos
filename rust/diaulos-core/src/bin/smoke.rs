use diaulos_core::{alarm, envelope, frame, identity, kdf, lockout, pq};

fn main() {
    let pass = "έξι λέξεις για δοκιμή καπνού";
    let data = "φορτίο καπνού".as_bytes();
    let env = envelope::seal(pass, data).expect("seal");
    assert_eq!(envelope::open(pass, &env).expect("open"), data.to_vec());
    assert!(envelope::open("λάθος", &env).is_err());
    println!("envelope: OK");

    let payload = vec![42u8; 1500];
    let frames = frame::split(1, &payload).expect("split");
    let mut r = frame::Reassembler::new();
    let mut got = None;
    for f in frames.iter().rev() {
        got = r.push(f, 0).expect("push");
    }
    assert_eq!(got.expect("complete"), payload);
    assert!(r.push(&frames[0], 1).is_err());
    println!("frame: {} πλαίσια, OK", frames.len());

    let mut l = lockout::Lockout::new(true);
    assert_eq!(l.attempt(0, false), lockout::Decision::Retry);
    assert_eq!(l.attempt(1, false), lockout::Decision::Retry);
    assert_eq!(l.attempt(2, false), lockout::Decision::Wait(900));
    assert_eq!(l.attempt(902, true), lockout::Decision::Unlocked);
    println!("lockout: OK");

    let kp: serde_json::Value = serde_json::from_str(&pq::kem_keygen().expect("kem")).unwrap();
    let enc: serde_json::Value =
        serde_json::from_str(&pq::kem_encaps(kp["ek"].as_str().unwrap()).expect("encaps")).unwrap();
    let ss_m =
        pq::kem_decaps(kp["dk"].as_str().unwrap(), enc["ct"].as_str().unwrap()).expect("decaps");
    assert_eq!(ss_m, enc["ss"].as_str().unwrap());

    let a: serde_json::Value = serde_json::from_str(&pq::x_keygen().unwrap()).unwrap();
    let b: serde_json::Value = serde_json::from_str(&pq::x_keygen().unwrap()).unwrap();
    let ss_x = pq::x_dh(a["sk"].as_str().unwrap(), b["pk"].as_str().unwrap()).unwrap();
    assert_eq!(
        ss_x,
        pq::x_dh(b["sk"].as_str().unwrap(), a["pk"].as_str().unwrap()).unwrap()
    );

    use base64::Engine;
    let de = base64::engine::general_purpose::STANDARD;
    let shared = pq::combine(
        &de.decode(&ss_m).unwrap(),
        &de.decode(&ss_x).unwrap(),
        &de.decode(b["pk"].as_str().unwrap()).unwrap(),
        &de.decode(b["pk"].as_str().unwrap()).unwrap(),
        &de.decode(kp["ek"].as_str().unwrap()).unwrap(),
    );
    let session = kdf::derive32(&shared, b"smoke", kdf::INFO_SESSION).expect("kdf");
    assert_eq!(session.len(), 32);
    println!("pq handshake: OK");

    let id = identity::generate().expect("identity");
    let fp = identity::fingerprint(&id.vk).expect("fingerprint");
    let rev = identity::revocation(&id, 1, "κλοπή συσκευής").expect("revocation");
    assert!(identity::verify_revocation(&rev));
    println!("identity: {fp}");

    let ak = alarm::keygen();
    let tok = alarm::token(&ak, 42).expect("token");
    assert!(alarm::verify(&ak, &tok, 43, 2));
    assert!(!alarm::verify(&ak, &tok, 99, 2));
    println!("alarm: OK");

    println!("smoke: όλα εντάξει");
}
