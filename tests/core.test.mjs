import test from 'node:test';
import assert from 'node:assert/strict';
import { hiddenPreview, hiddenPreviewList, PREVIEW_LEN } from '../ui/core/preview.mjs';
import { resolveCapabilities, unsupportedLabels, allKeys } from '../ui/core/caps.mjs';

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
