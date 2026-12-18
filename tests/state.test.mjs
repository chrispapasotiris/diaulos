import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeState, STATE_KEYS, MAX_MESSAGES } from '../ui/core/state.mjs';
import { sanitizeFeatures } from '../ui/core/settings.mjs';
import { DEFAULT_APPEARANCE } from '../ui/core/conversation.mjs';

function base() {
  return {
    theme: 'system', features: sanitizeFeatures(null), profile: { name: 'Εγώ', photo: '' },
    pinned: [], chats: [{ id: 'notes', name: 'Σημειωματάριο', role: 'τοπικό', notebook: true, lastAt: 1, nickname: '', photo: '', note: '', verified: false, fingerprint: '', appearance: { ...DEFAULT_APPEARANCE } }],
    messages: [], alarm: { key: 'a'.repeat(64), epoch: 1 }, relay: [], mediaMode: 'ask'
  };
}

test('prototype pollution απορρίπτεται', () => {
  const evil = JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"x":1}},"theme":"dark"}');
  const out = sanitizeState(evil, base());
  assert.equal(out.theme, 'dark');
  assert.equal({}.polluted, undefined);
  assert.equal(out.polluted, undefined);
  assert.deepEqual(Object.keys(out).sort(), [...STATE_KEYS].sort());
});

test('άγνωστα κλειδιά δεν περνούν', () => {
  const out = sanitizeState({ theme: 'dark', admin: true, role: 'root' }, base());
  assert.equal(out.admin, undefined);
  assert.equal(out.role, undefined);
});

test('άγνωστες συνομιλίες δεν εισάγονται', () => {
  const out = sanitizeState({ chats: [{ id: 'ξένη', name: 'Χ' }] }, base());
  assert.equal(out.chats.length, 1);
  assert.equal(out.chats[0].id, 'notes');
});

test('πλαστό αποτύπωμα απορρίπτεται', () => {
  const out = sanitizeState({ chats: [{ id: 'notes', fingerprint: 'δεν είναι hex' }] }, base());
  assert.equal(out.chats[0].fingerprint, '');
});

test('όριο μηνυμάτων και μορφής', () => {
  const many = Array.from({ length: MAX_MESSAGES + 50 }, (_, i) => ({ id: 'm' + i, chatId: 'notes', dir: 'out', at: i, text: 'x' }));
  many.push({ id: 'bad', chatId: 'notes', dir: 'xx', at: 1, text: 'y' });
  many.push(null);
  const out = sanitizeState({ messages: many }, base());
  assert.equal(out.messages.length, MAX_MESSAGES);
  assert.ok(out.messages.every((m) => m.dir === 'out'));
});

test('κακό κλειδί συναγερμού αντικαθίσταται', () => {
  const out = sanitizeState({ alarm: { key: 'zz', epoch: -3 } }, base());
  assert.equal(out.alarm.key, 'a'.repeat(64));
  assert.equal(out.alarm.epoch, 1);
});

test('άγνωστη τιμή καθαρισμού γυρίζει στο ρώτα', () => {
  assert.equal(sanitizeState({ mediaMode: 'bogus' }, base()).mediaMode, 'ask');
  assert.equal(sanitizeState({ mediaMode: 'never' }, base()).mediaMode, 'never');
});
