use diaulos_core::{envelope, frame, lockout};

fn main() {
    let pass = "έξι λέξεις για δοκιμή καπνού";
    let data = "φορτίο καπνού".as_bytes();
    let env = envelope::seal(pass, data).expect("seal");
    let back = envelope::open(pass, &env).expect("open");
    assert_eq!(back, data.to_vec());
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
    assert_eq!(l.attempt(3, true), lockout::Decision::Wait(899));
    assert_eq!(l.attempt(902, true), lockout::Decision::Unlocked);
    println!("lockout: OK");

    println!("smoke: όλα εντάξει");
}
