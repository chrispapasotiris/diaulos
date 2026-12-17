import test from 'node:test';
import assert from 'node:assert/strict';
import { hiddenPreview, hiddenPreviewList, PREVIEW_LEN } from '../ui/core/preview.mjs';
import { resolveCapabilities, unsupportedLabels, allKeys } from '../ui/core/caps.mjs';
import { initials, stripAccents } from '../ui/core/initials.mjs';
import { orderChats, lastMessage, timeLabel, clockLabel } from '../ui/core/chats.mjs';
import { seedChats, seedMessages } from '../ui/core/seed.mjs';
import { FEATURES, featureDefaults, sanitizeFeatures, byGroup } from '../ui/core/settings.mjs';
import { BACKGROUNDS, PALETTES, SIZES, DENSITIES, FONT_PX, PADS, GAPS, DEFAULT_APPEARANCE, sanitizeAppearance, readableOn, luminance, displayName, avatarOf, sanitizeNickname, paletteById, hexToRgba } from '../ui/core/conversation.mjs';
import { matches, normalizeFingerprint, groups, shortLabel } from '../ui/core/verify.mjs';

const FULL_PROBE = {
  bleAdvertising: true, wifiAware: true, wifiDirect: true, wifiRtt: true,
  nfc: true, hce: true, strongBox: true, verifiedBoot: true, tee: true,
  flagSecure: true, api34: true, osNetworkToggle: true, fcm: true,
  directBoot: true, biometric: true, localStore: true, blobDownload: true,
  fileReader: true, canvas: true, subtleCrypto: true, vibrate: true
};

test('προεπισκόπηση σταθερού μήκους, ανεξάρτητη από κείμενο', () => {
  for (const id of ['a', 'β', 'chat-1', 'x'.repeat(500)]) assert.equal(hiddenPreview(id).length, PREVIEW_LEN);
  const plain = hiddenPreview('chat-1');
  assert.equal(hiddenPreview('chat-1', 'μυστικό'), plain);
  assert.notEqual(hiddenPreview('chat-1'), hiddenPreview('chat-2'));
  assert.equal(hiddenPreviewList(['a', 'b']).length, 2);
});

test('άγνωστη δυνατότητα είναι μη υποστηριζόμενη', () => {
  const caps = resolveCapabilities({});
  assert.equal(caps.length, allKeys().length);
  for (const c of caps) { assert.equal(c.supported, false); assert.ok(c.reason.startsWith('άγνωστο')); }
});

test('ρητή απουσία δίνει άλλη αιτία', () => {
  const ble = resolveCapabilities({ bleAdvertising: false }).find((c) => c.key === 'bleRelay');
  assert.ok(ble.reason.startsWith('απουσία'));
});

test('χωρίς verified boot δεν υπάρχει ισχυρισμός hardware', () => {
  const caps = resolveCapabilities({ strongBox: true, verifiedBoot: false, flagSecure: true });
  assert.equal(caps.find((c) => c.key === 'hwIdentity').supported, false);
  assert.equal(caps.find((c) => c.key === 'screenBlock').supported, false);
});

test('όλα παρόντα σημαίνει όλα υποστηριζόμενα', () => {
  assert.equal(unsupportedLabels(FULL_PROBE).length, 0);
});

test('αρχικά χωρίς τόνους', () => {
  assert.equal(initials('Ρυθμός'), 'Ρ');
  assert.equal(initials('Νίκος Πυρήνας'), 'ΝΠ');
  assert.equal(initials('Ρέα Κρυπτογράφου'), 'ΡΚ');
  assert.equal(initials('Γιάννης Παπαδόπουλος Ωμέγα'), 'ΓΩ');
  assert.equal(initials(''), '?');
  assert.equal(stripAccents('άέήίόύώ'), 'αεηιουω');
});

test('ταξινόμηση και τελευταίο μήνυμα', () => {
  const chats = [{ id: 'a', name: 'Α', lastAt: 300 }, { id: 'b', name: 'Β', lastAt: 100 }, { id: 'c', name: 'Γ', lastAt: 200 }];
  const copy = JSON.parse(JSON.stringify(chats));
  assert.deepEqual(orderChats(chats, ['b']).map((c) => c.id), ['b', 'a', 'c']);
  assert.deepEqual(chats, copy);
  const msgs = [{ chatId: 'a', at: 1, text: 'πρώτο' }, { chatId: 'a', at: 9, text: 'τελευταίο' }];
  assert.equal(lastMessage(msgs, 'a').text, 'τελευταίο');
  assert.equal(lastMessage(msgs, 'z'), null);
});

test('ετικέτες χρόνου', () => {
  const now = new Date(2026, 11, 18, 12, 0).getTime();
  assert.equal(timeLabel(now, now), 'τώρα');
  assert.equal(timeLabel(now - 5 * 60000, now), '5λ');
  assert.equal(timeLabel(now - 3 * 3600000, now), '3ω');
  assert.equal(timeLabel(now - 26 * 3600000, now), 'χθες');
  assert.equal(clockLabel(now), '12:00');
});

test('δοκιμαστικά δεδομένα συνεπή', () => {
  const now = Date.now();
  const chats = seedChats(now);
  const msgs = seedMessages(now);
  assert.equal(chats.length, 1);
  assert.equal(chats[0].id, 'notes');
  assert.equal(chats[0].notebook, true);
  assert.equal(initials(chats[0].name), 'N');
  assert.deepEqual(msgs, []);
  assert.equal(lastMessage(msgs, 'notes'), null);
  assert.equal(new Set(msgs.map((m) => m.id)).size, msgs.length);
});

test('κάθε λειτουργία έχει προεπιλογή και ομάδα', () => {
  const d = featureDefaults();
  assert.equal(Object.keys(d).length, FEATURES.length);
  for (const f of FEATURES) {
    assert.equal(typeof d[f.id], 'boolean');
    assert.ok(byGroup(f.group).some((x) => x.id === f.id));
  }
  assert.equal(d.warnUnverified, true);
  assert.equal(d.alarmArmed, false);
});

test('sanitize λειτουργιών απορρίπτει σκουπίδια', () => {
  const s = sanitizeFeatures({ hidePreview: 'ναι', alarmArmed: true, άγνωστο: true });
  assert.equal(s.hidePreview, false);
  assert.equal(s.alarmArmed, true);
  assert.equal(Object.keys(s).length, FEATURES.length);
  assert.deepEqual(sanitizeFeatures(null), featureDefaults());
});

test('εμφάνιση συνομιλίας sanitize και όρια', () => {
  const a = sanitizeAppearance({ bg: 'petrol', inColor: '#AABBCC', outColor: 'κόκκινο', radius: 999, density: -4 });
  assert.equal(a.bg, 'petrol');
  assert.equal(a.inColor, '#aabbcc');
  assert.equal(a.outColor, '');
  assert.equal(a.radius, 26);
  assert.equal(a.density, 0);
  assert.deepEqual(sanitizeAppearance(null), DEFAULT_APPEARANCE);
  assert.equal(BACKGROUNDS.length, 6);
});

test('τρεις παλέτες με διαφορετικό φινίρισμα', () => {
  assert.equal(PALETTES.length, 3);
  assert.deepEqual(PALETTES.map((p) => p.finish), ['flat', 'metal', 'neon']);
  for (const p of PALETTES) {
    assert.equal(p.colors.length, 8);
    for (const c of p.colors) assert.match(c.hex, /^#[0-9a-f]{6}$/);
    assert.equal(paletteById(p.id).id, p.id);
  }
  assert.equal(paletteById('άγνωστο').id, 'base');
});

test('μέγεθος και πυκνότητα είναι ανεξάρτητα', () => {
  const small = sanitizeAppearance({ size: 0, density: 2 });
  const big = sanitizeAppearance({ size: 2, density: 0 });
  assert.equal(FONT_PX[small.size], 13);
  assert.equal(GAPS[small.density], 3);
  assert.equal(FONT_PX[big.size], 16.5);
  assert.equal(GAPS[big.density], 13);
  assert.equal(SIZES.length, 3);
  assert.equal(DENSITIES.length, 3);
  assert.equal(PADS.length, 3);
});

test('το φινίρισμα ακολουθεί την παλέτα', () => {
  assert.equal(sanitizeAppearance({ palette: 'metal' }).finish, 'metal');
  assert.equal(sanitizeAppearance({ palette: 'neon', finish: 'flat' }).finish, 'neon');
  assert.equal(sanitizeAppearance({ palette: 'base' }).finish, 'flat');
});

test('αντίθεση και λάμψη', () => {
  assert.ok(luminance('#ffffff') > luminance('#000000'));
  assert.equal(readableOn('#ffffff', '#101619', '#f2f6f7'), '#101619');
  assert.equal(readableOn('#101619', '#101619', '#f2f6f7'), '#f2f6f7');
  assert.equal(hexToRgba('#ccff00', 0.5), 'rgba(204,255,0,0.5)');
  assert.equal(hexToRgba('άκυρο', 0.5), 'rgba(0,0,0,0.5)');
});

test('η επιλογή παλέτας δίνει ορατά χρώματα', () => {
  for (const p of PALETTES) {
    if (p.id === 'base') continue;
    assert.match(p.pick.in, /^#[0-9a-f]{6}$/);
    assert.match(p.pick.out, /^#[0-9a-f]{6}$/);
    assert.notEqual(p.pick.in, p.pick.out);
  }
});

test('ψευδώνυμο και φωτογραφία υπερισχύουν', () => {
  const chat = { name: 'Νίκος Πυρήνας', nickname: '  ο Ν ', photo: 'data:image/jpeg;base64,AAA' };
  assert.equal(displayName(chat), 'ο Ν');
  assert.equal(avatarOf(chat).kind, 'photo');
  assert.equal(avatarOf({ name: 'Ρέα', nickname: '', photo: '' }).kind, 'initials');
  assert.equal(sanitizeNickname('x'.repeat(90)).length, 40);
});

test('σύγκριση αποτυπώματος', () => {
  const fp = '00112233445566778899aabbccddeeff';
  assert.ok(matches(fp, '0011 2233 4455 6677 8899 aabb ccdd eeff'));
  assert.equal(matches(fp, '00112233445566778899aabbccddee00'), false);
  assert.equal(matches(fp, ''), false);
  assert.equal(normalizeFingerprint('AA bb-cc'), 'aabbcc');
  assert.equal(groups(fp).length, 4);
  assert.equal(shortLabel(fp), '0011 2233');
});
