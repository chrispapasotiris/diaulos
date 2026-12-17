use diaulos_core::{
    alarm, beacon, envelope, frame, identity, kdf, lockout, pq, recovery, relay, session, sim,
    update, vault,
};

fn main() {
    let pass = "έξι λέξεις για δοκιμή καπνού";
    let data = "φορτίο καπνού".as_bytes();
    let env = envelope::seal(pass, data).expect("seal");
    assert_eq!(envelope::open(pass, &env).expect("open"), data.to_vec());
    println!("envelope: OK");

    let payload = vec![42u8; 1500];
    let frames = frame::split(1, &payload).expect("split");
    let mut r = frame::Reassembler::new();
    let mut got = None;
    for f in frames.iter().rev() {
        got = r.push(f, 0).expect("push");
    }
    assert_eq!(got.expect("complete"), payload);
    println!("frame: {} πλαίσια, OK", frames.len());

    let mut l = lockout::Lockout::new(true);
    l.attempt(0, false);
    l.attempt(1, false);
    assert_eq!(l.attempt(2, false), lockout::Decision::Wait(900));
    assert_eq!(l.attempt(902, true), lockout::Decision::Unlocked);
    println!("lockout: OK");

    let kp: serde_json::Value = serde_json::from_str(&pq::kem_keygen().unwrap()).unwrap();
    let enc: serde_json::Value =
        serde_json::from_str(&pq::kem_encaps(kp["ek"].as_str().unwrap()).unwrap()).unwrap();
    let ss_m = pq::kem_decaps(kp["dk"].as_str().unwrap(), enc["ct"].as_str().unwrap()).unwrap();
    let a: serde_json::Value = serde_json::from_str(&pq::x_keygen().unwrap()).unwrap();
    let b: serde_json::Value = serde_json::from_str(&pq::x_keygen().unwrap()).unwrap();
    let ss_x = pq::x_dh(a["sk"].as_str().unwrap(), b["pk"].as_str().unwrap()).unwrap();
    use base64::Engine;
    let de = base64::engine::general_purpose::STANDARD;
    let shared = pq::combine(
        &de.decode(&ss_m).unwrap(),
        &de.decode(&ss_x).unwrap(),
        &de.decode(b["pk"].as_str().unwrap()).unwrap(),
        &de.decode(b["pk"].as_str().unwrap()).unwrap(),
        &de.decode(kp["ek"].as_str().unwrap()).unwrap(),
    );
    let session_key = kdf::derive32(&shared, b"smoke", kdf::INFO_SESSION).unwrap();
    println!("pq handshake: OK");

    let mut sa = session::Session::new(&session_key, b"chat", true).unwrap();
    let mut sb = session::Session::new(&session_key, b"chat", false).unwrap();
    let c1 = sa.seal(b"chat", b"ena").unwrap();
    let c2 = sa.seal(b"chat", b"dyo").unwrap();
    assert_eq!(sb.open(b"chat", &c1).unwrap(), b"ena".to_vec());
    assert_eq!(sb.open(b"chat", &c2).unwrap(), b"dyo".to_vec());
    assert!(sb.open(b"chat", &c1).is_err());
    let reply = sb.seal(b"chat", b"tria").unwrap();
    assert_eq!(sa.open(b"chat", &reply).unwrap(), b"tria".to_vec());
    sa.close();
    assert!(sa.seal(b"chat", b"x").is_err());
    println!("session: OK");

    let mut v = vault::Vault::new();
    let key = v.db_key().unwrap().to_vec();
    let rec = recovery::wrap_with(pass, &key, v.epoch(), "smoke-device", envelope::TEST).unwrap();
    let back = recovery::open(pass, &rec).unwrap();
    assert_eq!(back.key_bytes().unwrap(), key);
    v.crypto_erase();
    assert!(v.db_key().is_err());
    let ak = de.encode(v.alarm_key());
    let tok = alarm::token(&ak, v.epoch()).unwrap();
    assert!(alarm::verify(&ak, &tok, v.epoch(), 1));
    println!("vault + recovery: OK, εποχή {}", v.epoch());

    let bf = beacon::build(&tok, v.epoch()).unwrap();
    let (e, t) = beacon::parse(&bf).unwrap();
    assert_eq!(e, v.epoch());
    assert_eq!(t, tok);
    let id = identity::generate().unwrap();
    let rev = identity::revocation(&id, 1, "κλοπή").unwrap();
    assert!(identity::verify_revocation(&rev));
    let sig = pq::dsa_sign(&id.sk, b"alarm statement").unwrap();
    let parts = beacon::fragments(&de.decode(&sig).unwrap()).unwrap();
    assert_eq!(
        beacon::join(&parts).unwrap().len(),
        de.decode(&sig).unwrap().len()
    );
    println!("beacon + identity: {} θραύσματα υπογραφής", parts.len());

    let mut q = relay::Queue::new(4, 16);
    assert!(q.offer(1, "peer", vec![1, 2, 3], 0, 0).unwrap());
    assert!(!q.offer(1, "peer", vec![1, 2, 3], 0, 0).unwrap());
    assert!(q.ack(1));
    let rep = sim::run(4, 30, 10, 7);
    println!(
        "relay + sim: {} παραδόθηκαν, {} χάθηκαν",
        rep.delivered, rep.dropped
    );

    let up: serde_json::Value = serde_json::from_str(&pq::dsa_keygen().unwrap()).unwrap();
    let man = update::sign(up["sk"].as_str().unwrap(), "0.2.0", &update::digest(b"apk")).unwrap();
    assert!(update::verify(up["vk"].as_str().unwrap(), &man, "0.1.0").is_ok());
    assert!(update::verify(up["vk"].as_str().unwrap(), &man, "0.3.0").is_err());
    println!("update: OK");

    ratchet_smoke();
    safe_smoke();
    invite_smoke();

    println!("smoke: όλα εντάξει");
}

pub fn ratchet_smoke() {
    let signer = diaulos_core::identity::generate().expect("signer");
    let bob = diaulos_core::ratchet::new_identity().expect("identity");
    let bundle = diaulos_core::ratchet::bundle_of(&bob, &signer, 1).expect("bundle");
    let shared = [21u8; 32];
    let mut a =
        diaulos_core::ratchet::Ratchet::initiator(&shared, &bundle, &signer.vk).expect("initiator");
    let mut b = diaulos_core::ratchet::Ratchet::responder(&shared, &bob).expect("responder");
    let m0 = a.encrypt(b"miden").expect("e0");
    let m1 = a.encrypt(b"ena").expect("e1");
    assert_eq!(b.decrypt(&m1).expect("d1"), b"ena".to_vec());
    assert_eq!(b.decrypt(&m0).expect("d0"), b"miden".to_vec());
    assert!(b.decrypt(&m0).is_err());
    let mut evil = m0.clone();
    evil.header.dh = diaulos_core::ratchet::new_identity().expect("x").dh_pk;
    assert!(b.decrypt(&evil).is_err());
    let reply = b.encrypt(b"pisw").expect("reply");
    assert_eq!(a.decrypt(&reply).expect("dreply"), b"pisw".to_vec());
    println!(
        "ratchet: {} βήματα εκκινητή, {} αποκρινόμενου",
        a.steps(),
        b.steps()
    );
}

pub fn safe_smoke() {
    let pass = "έξι λέξεις για δοκιμή χρηματοκιβωτίου";
    let mut s = diaulos_core::safe::Safe::create_with(
        pass,
        Some("πίεση"),
        true,
        60,
        diaulos_core::envelope::TEST,
    )
    .expect("create");
    assert_eq!(
        s.attempt(0, pass).expect("unlock"),
        diaulos_core::safe::Access::Unlocked
    );
    s.put("note", b"simeiosi", 1).expect("put");
    assert_eq!(s.get("note", 2).expect("get"), b"simeiosi".to_vec());
    assert!(!s.tick(30));
    assert!(s.tick(120));
    assert!(s.get("note", 121).is_err());
    assert_eq!(
        s.attempt(200, "πίεση").expect("duress"),
        diaulos_core::safe::Access::Duress
    );
    assert!(s.ids().is_empty());
    println!("safe: OK, εποχή {}", s.epoch());
}

pub fn invite_smoke() {
    let phrase = diaulos_core::words::phrase(6).expect("phrase");
    assert!(diaulos_core::words::phrase_bits(&phrase) > 77.0);
    let mut code = diaulos_core::invite::Invite::new_code(0, false);
    let c = code.code().to_string();
    assert_eq!(
        code.redeem(1, "a", &c).expect("redeem"),
        diaulos_core::invite::Redeem::Accepted
    );
    assert!(code.redeem(2, "b", &c).is_err());
    let mut pass = diaulos_core::invite::Invite::new_passphrase(0, 2, true).expect("passphrase");
    let p = pass.code().to_string();
    assert_eq!(
        pass.redeem(1, "a", &p).expect("pending"),
        diaulos_core::invite::Redeem::Pending
    );
    pass.approve("a").expect("approve");
    let qr = diaulos_core::invite::QrPayload {
        fp: "0011223344556677".to_string(),
        expires: 900,
        addr: "192.168.1.5:45100".to_string(),
    };
    let enc = qr.encode();
    assert_eq!(
        diaulos_core::invite::QrPayload::decode(&enc).expect("decode"),
        qr
    );
    println!(
        "invite: OK, φράση {:.1} bits, {} χρήσεις απομένουν",
        diaulos_core::words::phrase_bits(&phrase),
        pass.uses_left()
    );
}
