//! Ανάγνωση και καθαρισμός metadata σε JPEG και MP4, τοπικά, χωρίς επανακωδικοποίηση.
//! Ο καθαρισμός δεν βγάζει ό,τι φαίνεται μέσα στην εικόνα. Αυτό μένει στον χρήστη.

const JPEG_DROP: [u8; 4] = [0xE1, 0xE2, 0xED, 0xFE];
const CONTAINERS: [&[u8; 4]; 6] = [b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts"];
const DROP_BOX: [&[u8; 4]; 3] = [b"udta", b"meta", b"uuid"];

pub fn is_jpeg(b: &[u8]) -> bool {
    b.len() > 4 && b[0] == 0xFF && b[1] == 0xD8
}

pub fn is_mp4(b: &[u8]) -> bool {
    b.len() > 12 && &b[4..8] == b"ftyp"
}

fn be16(b: &[u8], i: usize) -> usize {
    u16::from_be_bytes([b[i], b[i + 1]]) as usize
}

pub fn inspect_jpeg(b: &[u8]) -> Result<Vec<String>, String> {
    if !is_jpeg(b) {
        return Err("δεν είναι JPEG".to_string());
    }
    let mut out = Vec::new();
    let mut i = 2;
    while i + 4 <= b.len() {
        if b[i] != 0xFF {
            return Err("κακή δομή JPEG".to_string());
        }
        let marker = b[i + 1];
        if marker == 0x01 || (0xD0..=0xD7).contains(&marker) {
            i += 2;
            continue;
        }
        if marker == 0xDA || marker == 0xD9 {
            break;
        }
        let len = be16(b, i + 2);
        if len < 2 || i + 2 + len > b.len() {
            return Err("κακό μήκος τμήματος".to_string());
        }
        let body = &b[i + 4..i + 2 + len];
        if marker == 0xE1 && body.starts_with(b"Exif\0\0") {
            out.push("Exif".to_string());
            if body.len() >= 16 {
                let tiff = &body[6..];
                let le = &tiff[0..2] == b"II";
                let entries = if le {
                    u16::from_le_bytes([tiff[8], tiff[9]]) as usize
                } else {
                    u16::from_be_bytes([tiff[8], tiff[9]]) as usize
                };
                out.push(format!("IFD0: {entries} πεδία"));
                for k in 0..entries.min(64) {
                    let off = 10 + k * 12;
                    if off + 2 > tiff.len() {
                        break;
                    }
                    let tag = if le {
                        u16::from_le_bytes([tiff[off], tiff[off + 1]])
                    } else {
                        u16::from_be_bytes([tiff[off], tiff[off + 1]])
                    };
                    match tag {
                        0x010F => out.push("Κατασκευαστής".to_string()),
                        0x0110 => out.push("Μοντέλο".to_string()),
                        0x0132 => out.push("Ημερομηνία".to_string()),
                        0x0131 => out.push("Λογισμικό".to_string()),
                        0x8825 => out.push("GPS".to_string()),
                        _ => {}
                    }
                }
            }
        } else if marker == 0xE2 {
            out.push("ICC".to_string());
        } else if marker == 0xED {
            out.push("IPTC".to_string());
        } else if marker == 0xFE {
            out.push("Σχόλιο".to_string());
        }
        i += 2 + len;
    }
    Ok(out)
}

pub fn scrub_jpeg(b: &[u8]) -> Result<Vec<u8>, String> {
    if !is_jpeg(b) {
        return Err("δεν είναι JPEG".to_string());
    }
    let mut out = vec![0xFF, 0xD8];
    let mut i = 2;
    while i + 4 <= b.len() {
        if b[i] != 0xFF {
            return Err("κακή δομή JPEG".to_string());
        }
        let marker = b[i + 1];
        if marker == 0x01 || (0xD0..=0xD7).contains(&marker) {
            i += 2;
            continue;
        }
        if marker == 0xDA {
            out.extend_from_slice(&b[i..]);
            return Ok(out);
        }
        if marker == 0xD9 {
            out.extend_from_slice(&b[i..]);
            return Ok(out);
        }
        let len = be16(b, i + 2);
        if len < 2 || i + 2 + len > b.len() {
            return Err("κακό μήκος τμήματος".to_string());
        }
        if !JPEG_DROP.contains(&marker) {
            out.extend_from_slice(&b[i..i + 2 + len]);
        }
        i += 2 + len;
    }
    Err("ημιτελές JPEG".to_string())
}

fn zero_times(kind: &[u8; 4], body: &mut [u8]) {
    if kind != b"mvhd" && kind != b"tkhd" && kind != b"mdhd" {
        return;
    }
    if body.is_empty() {
        return;
    }
    let wide = body[0] == 1;
    let range = if wide { 4..20 } else { 4..12 };
    if body.len() >= range.end {
        for byte in &mut body[range] {
            *byte = 0;
        }
    }
}

fn boxes(b: &[u8], path: &str, found: &mut Vec<String>, keep: &mut Vec<u8>) -> Result<(), String> {
    let mut i = 0;
    while i + 8 <= b.len() {
        let small = u32::from_be_bytes([b[i], b[i + 1], b[i + 2], b[i + 3]]) as usize;
        let (size, header) = if small == 1 {
            if i + 16 > b.len() {
                return Err("κακό μεγάλο κουτί".to_string());
            }
            let big = u64::from_be_bytes(b[i + 8..i + 16].try_into().unwrap()) as usize;
            (big, 16usize)
        } else if small == 0 {
            (b.len() - i, 8usize)
        } else {
            (small, 8usize)
        };
        if size < header || i + size > b.len() {
            return Err("κακό κουτί MP4".to_string());
        }
        let mut kind = [0u8; 4];
        kind.copy_from_slice(&b[i + 4..i + 8]);
        let name = format!("{path}/{}", String::from_utf8_lossy(&kind));
        if DROP_BOX.contains(&&kind) {
            found.push(name);
        } else if CONTAINERS.contains(&&kind) {
            let mut inner = Vec::new();
            boxes(&b[i + header..i + size], &name, found, &mut inner)?;
            if header == 16 {
                keep.extend_from_slice(&1u32.to_be_bytes());
                keep.extend_from_slice(&kind);
                keep.extend_from_slice(&((inner.len() + 16) as u64).to_be_bytes());
            } else {
                keep.extend_from_slice(&((inner.len() + 8) as u32).to_be_bytes());
                keep.extend_from_slice(&kind);
            }
            keep.extend_from_slice(&inner);
        } else {
            let mut body = b[i..i + size].to_vec();
            zero_times(&kind, &mut body[header..]);
            keep.extend_from_slice(&body);
        }
        i += size;
    }
    Ok(())
}

pub fn inspect_mp4(b: &[u8]) -> Result<Vec<String>, String> {
    if !is_mp4(b) {
        return Err("δεν είναι MP4".to_string());
    }
    let mut found = Vec::new();
    let mut keep = Vec::new();
    boxes(b, "", &mut found, &mut keep)?;
    Ok(found)
}

pub fn scrub_mp4(b: &[u8]) -> Result<Vec<u8>, String> {
    if !is_mp4(b) {
        return Err("δεν είναι MP4".to_string());
    }
    let mut found = Vec::new();
    let mut keep = Vec::new();
    boxes(b, "", &mut found, &mut keep)?;
    Ok(keep)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn seg(marker: u8, body: &[u8]) -> Vec<u8> {
        let mut v = vec![0xFF, marker];
        v.extend_from_slice(&((body.len() + 2) as u16).to_be_bytes());
        v.extend_from_slice(body);
        v
    }

    fn jpeg_with_gps() -> Vec<u8> {
        let mut tiff = b"MM\0\x2a\0\0\0\x08".to_vec();
        tiff.extend_from_slice(&2u16.to_be_bytes());
        for tag in [0x0110u16, 0x8825u16] {
            tiff.extend_from_slice(&tag.to_be_bytes());
            tiff.extend_from_slice(&[0, 4, 0, 0, 0, 1, 0, 0, 0, 0]);
        }
        let mut exif = b"Exif\0\0".to_vec();
        exif.extend_from_slice(&tiff);
        let mut v = vec![0xFF, 0xD8];
        v.extend(seg(0xE0, b"JFIF\0"));
        v.extend(seg(0xE1, &exif));
        v.extend(seg(0xFE, b"sxolio"));
        v.extend(seg(0xDB, &[0u8; 64]));
        v.extend(seg(0xDA, &[0x01, 0x02]));
        v.extend_from_slice(&[0x12, 0x34, 0xFF, 0xD9]);
        v
    }

    fn mp4_with_udta() -> Vec<u8> {
        fn bx(kind: &[u8], body: &[u8]) -> Vec<u8> {
            let mut v = ((body.len() + 8) as u32).to_be_bytes().to_vec();
            v.extend_from_slice(kind);
            v.extend_from_slice(body);
            v
        }
        let mut v = bx(b"ftyp", b"isom");
        v.extend(bx(b"moov", &bx(b"udta", b"iphone gps")));
        v.extend(bx(b"mdat", &[7u8; 32]));
        v
    }

    #[test]
    fn jpeg_inspect_finds_gps_and_model() {
        let j = jpeg_with_gps();
        let tags = inspect_jpeg(&j).unwrap();
        assert!(tags.iter().any(|t| t == "GPS"));
        assert!(tags.iter().any(|t| t == "Μοντέλο"));
        assert!(tags.iter().any(|t| t == "Σχόλιο"));
    }

    #[test]
    fn jpeg_scrub_keeps_image() {
        let j = jpeg_with_gps();
        let clean = scrub_jpeg(&j).unwrap();
        assert!(clean.len() < j.len());
        assert!(is_jpeg(&clean));
        assert!(inspect_jpeg(&clean).unwrap().is_empty());
        assert!(clean.ends_with(&[0xFF, 0xD9]));
        assert!(clean.windows(2).any(|w| w == [0xFF, 0xDA]));
    }

    #[test]
    fn mp4_scrub_drops_udta_keeps_mdat() {
        let m = mp4_with_udta();
        assert_eq!(inspect_mp4(&m).unwrap(), vec!["/moov/udta".to_string()]);
        let clean = scrub_mp4(&m).unwrap();
        assert!(clean.len() < m.len());
        assert!(inspect_mp4(&clean).unwrap().is_empty());
        assert!(clean.windows(4).any(|w| w == b"mdat"));
        assert!(clean.windows(32).any(|w| w == [7u8; 32]));
    }

    #[test]
    fn wrong_format_rejected() {
        assert!(inspect_jpeg("όχι εικόνα".as_bytes()).is_err());
        assert!(scrub_mp4("όχι βίντεο".as_bytes()).is_err());
    }

    #[test]
    fn large_box_and_zero_size_accepted() {
        fn big(kind: &[u8], body: &[u8]) -> Vec<u8> {
            let mut v = 1u32.to_be_bytes().to_vec();
            v.extend_from_slice(kind);
            v.extend_from_slice(&((body.len() + 16) as u64).to_be_bytes());
            v.extend_from_slice(body);
            v
        }
        let mut m = Vec::new();
        m.extend_from_slice(&12u32.to_be_bytes());
        m.extend_from_slice(b"ftyp");
        m.extend_from_slice(b"isom");
        m.extend(big(b"mdat", &[3u8; 20]));
        assert!(inspect_mp4(&m).unwrap().is_empty());
        let clean = scrub_mp4(&m).unwrap();
        assert!(clean.windows(20).any(|w| w == [3u8; 20]));
    }

    #[test]
    fn creation_times_are_zeroed() {
        fn bx(kind: &[u8], body: &[u8]) -> Vec<u8> {
            let mut v = ((body.len() + 8) as u32).to_be_bytes().to_vec();
            v.extend_from_slice(kind);
            v.extend_from_slice(body);
            v
        }
        let mut mvhd = vec![0u8, 0, 0, 0];
        mvhd.extend_from_slice(&[0xAA; 8]);
        mvhd.extend_from_slice(&[0u8; 12]);
        let mut m = bx(b"ftyp", b"isom");
        m.extend(bx(b"moov", &bx(b"mvhd", &mvhd)));
        let clean = scrub_mp4(&m).unwrap();
        assert!(!clean.windows(8).any(|w| w == [0xAA; 8]));
    }

    #[test]
    fn truncated_exif_does_not_panic() {
        let mut v = vec![0xFF, 0xD8];
        let mut body = b"Exif\0\0".to_vec();
        body.extend_from_slice(b"MM\0\x2a\0");
        v.extend_from_slice(&[0xFF]);
        v.extend_from_slice(&[0xE1]);
        v.extend_from_slice(&((body.len() + 2) as u16).to_be_bytes());
        v.extend_from_slice(&body);
        v.extend_from_slice(&[0xFF, 0xD9]);
        let _ = inspect_jpeg(&v);
    }
}
