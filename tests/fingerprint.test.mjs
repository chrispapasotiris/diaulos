import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeState } from '../ui/core/state.mjs';

const VK = 'A'.repeat(2603) + '=';
const base = () => ({
  theme: 'dark',
  chats: [{ id: 'c1', nickname: '', photo: '', note: '', verified: false, fingerprint: '', vk: '', appearance: {} }],
  alarm: { key: 'a'.repeat(64), epoch: 1 }
});
const withChat = (c) => sanitizeState({ chats: [{ id: 'c1', ...c }] }, base()).chats[0];

test('το αποτύπωμα του πυρήνα με κενά γίνεται δεκτό', () => {
  const fp = 'f5f958e4 b4eee762 8f0027a1 2d7c943a';
  assert.equal(withChat({ fingerprint: fp }).fingerprint, 'f5f958e4b4eee7628f0027a12d7c943a');
});

test('το δημόσιο κλειδί ML-DSA-65 κρατιέται με το σωστό μέγεθος', () => {
  assert.equal(withChat({ vk: VK }).vk, VK);
  assert.equal(withChat({ vk: 'A'.repeat(100) }).vk, '');
  assert.equal(withChat({ vk: 42 }).vk, '');
});

test('σκουπίδια σε αποτύπωμα και κλειδί απορρίπτονται', () => {
  assert.equal(withChat({ fingerprint: 'ζζζ' }).fingerprint, '');
  assert.equal(withChat({ fingerprint: 'ff' }).fingerprint, '');
  assert.equal(withChat({ vk: VK.slice(0, 2603) + '!' }).vk, '');
});
