import test from 'node:test';
import assert from 'node:assert/strict';
import { hiddenPreview, hiddenPreviewList, PREVIEW_LEN } from '../ui/core/preview.mjs';
import { resolveCapabilities, unsupportedLabels, allKeys } from '../ui/core/caps.mjs';
import { initials, stripAccents } from '../ui/core/initials.mjs';
import { orderChats, lastMessage, timeLabel, clockLabel } from '../ui/core/chats.mjs';
import { seedChats, seedMessages } from '../ui/core/seed.mjs';

test('η προεπισκόπηση έχει σταθερό μήκος', () => {
  for (const id of ['a', 'β', 'chat-1', 'x'.repeat(500)]) {
    assert.equal(hiddenPreview(id).length, PREVIEW_LEN);
  }
});

test('η προεπισκόπηση είναι σταθερή ανά συνομιλία', () => {
  assert.equal(hiddenPreview('chat-1'), hiddenPreview('chat-1'));
  assert.notEqual(hiddenPreview('chat-1'), hiddenPreview('chat-2'));
});

test('η προεπισκόπηση αγνοεί οτιδήποτε άλλο της δοθεί', () => {
  const plain = hiddenPreview('chat-1');
  assert.equal(hiddenPreview('chat-1', 'μυστικό κείμενο'), plain);
  assert.equal(hiddenPreview('chat-1', { text: 'μυστικό' }), plain);
});

test('λίστα συνομιλιών', () => {
  const out = hiddenPreviewList(['a', 'b']);
  assert.equal(out.length, 2);
  assert.equal(out[0].preview.length, PREVIEW_LEN);
});

test('άγνωστη δυνατότητα είναι μη υποστηριζόμενη', () => {
  const caps = resolveCapabilities({});
  assert.equal(caps.length, allKeys().length);
  for (const c of caps) {
    assert.equal(c.supported, false);
    assert.ok(c.reason.startsWith('άγνωστο'));
  }
});

test('ρητή απουσία δίνει άλλη αιτία από το άγνωστο', () => {
  const caps = resolveCapabilities({ bleAdvertising: false });
  const ble = caps.find((c) => c.key === 'bleRelay');
  assert.equal(ble.supported, false);
  assert.ok(ble.reason.startsWith('απουσία'));
});

test('χωρίς verified boot δεν υπάρχει ισχυρισμός hardware', () => {
  const caps = resolveCapabilities({ strongBox: true, verifiedBoot: false, flagSecure: true });
  assert.equal(caps.find((c) => c.key === 'hwIdentity').supported, false);
  assert.equal(caps.find((c) => c.key === 'screenBlock').supported, false);
});

test('όλα παρόντα σημαίνει όλα υποστηριζόμενα', () => {
  const probe = {
    bleAdvertising: true, wifiAware: true, wifiDirect: true, wifiRtt: true,
    nfc: true, hce: true, strongBox: true, verifiedBoot: true, tee: true,
    flagSecure: true, api34: true, osNetworkToggle: true, fcm: true,
    directBoot: true, biometric: true
  };
  assert.equal(unsupportedLabels(probe).length, 0);
});

test('ενιαίο όνομα δίνει ένα γράμμα', () => {
  assert.equal(initials('Ρυθμός'), 'Ρ');
  assert.equal(initials('  Νίκος  '), 'Ν');
});

test('ονοματεπώνυμο δίνει δύο γράμματα χωρίς τόνους', () => {
  assert.equal(initials('Νίκος Πυρήνας'), 'ΝΠ');
  assert.equal(initials('Ρέα Κρυπτογράφου'), 'ΡΚ');
  assert.equal(initials('Έλενα Ωμέγα'), 'ΕΩ');
});

test('τρία ονόματα παίρνουν πρώτο και τελευταίο', () => {
  assert.equal(initials('Γιάννης Παπαδόπουλος Ωμέγα'), 'ΓΩ');
});

test('κενό όνομα δεν σπάει', () => {
  assert.equal(initials(''), '?');
  assert.equal(initials(null), '?');
  assert.equal(stripAccents('άέήίόύώ'), 'αεηιουω');
});

test('τα καρφιτσωμένα προηγούνται χωρίς μετάλλαξη εισόδου', () => {
  const chats = [
    { id: 'a', name: 'Α', lastAt: 300 },
    { id: 'b', name: 'Β', lastAt: 100 },
    { id: 'c', name: 'Γ', lastAt: 200 }
  ];
  const copy = JSON.parse(JSON.stringify(chats));
  assert.deepEqual(orderChats(chats, ['b']).map((c) => c.id), ['b', 'a', 'c']);
  assert.deepEqual(orderChats(chats, []).map((c) => c.id), ['a', 'c', 'b']);
  assert.deepEqual(chats, copy);
});

test('τελευταίο μήνυμα ανά συνομιλία', () => {
  const msgs = [
    { chatId: 'a', at: 1, text: 'πρώτο' },
    { chatId: 'a', at: 9, text: 'τελευταίο' },
    { chatId: 'b', at: 5, text: 'άλλο' }
  ];
  assert.equal(lastMessage(msgs, 'a').text, 'τελευταίο');
  assert.equal(lastMessage(msgs, 'b').text, 'άλλο');
  assert.equal(lastMessage(msgs, 'c'), null);
});

test('ετικέτες χρόνου', () => {
  const now = new Date(2026, 11, 18, 12, 0).getTime();
  assert.equal(timeLabel(now, now), 'τώρα');
  assert.equal(timeLabel(now - 5 * 60000, now), '5λ');
  assert.equal(timeLabel(now - 3 * 3600000, now), '3ω');
  assert.equal(timeLabel(now - 26 * 3600000, now), 'χθες');
  assert.equal(timeLabel(now - 10 * 86400000, now), '8/12');
  assert.equal(clockLabel(now), '12:00');
});

test('τα δοκιμαστικά δεδομένα είναι συνεπή', () => {
  const now = Date.now();
  const chats = seedChats(now);
  const msgs = seedMessages(now);
  assert.equal(chats.length, 2);
  for (const c of chats) {
    assert.ok(lastMessage(msgs, c.id));
    assert.equal(lastMessage(msgs, c.id).at, c.lastAt);
    assert.equal(initials(c.name).length, 2);
  }
  assert.equal(new Set(msgs.map((m) => m.id)).size, msgs.length);
});

test('η κρυφή προεπισκόπηση δεν εξαρτάται από τα μηνύματα', () => {
  const now = Date.now();
  const msgs = seedMessages(now);
  const a = hiddenPreview('dev-nikos');
  msgs[0].text = 'άλλο κείμενο εντελώς';
  assert.equal(hiddenPreview('dev-nikos'), a);
});
