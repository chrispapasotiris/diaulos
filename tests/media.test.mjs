import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeMode, needsConfirm, shouldScrub, kindOf, sizeOk, MAX_ATTACH_BYTES, STRIP_CATEGORIES } from '../ui/core/media.mjs';

test('προεπιλογή είναι το ρώτα', () => {
  assert.equal(sanitizeMode(undefined), 'ask');
  assert.equal(sanitizeMode('χακέρ'), 'ask');
  assert.equal(sanitizeMode('always'), 'always');
});

test('ρώτα μόνο για εικόνα και βίντεο', () => {
  assert.equal(needsConfirm('ask', 'image'), true);
  assert.equal(needsConfirm('ask', 'video'), true);
  assert.equal(needsConfirm('ask', 'other'), false);
  assert.equal(needsConfirm('always', 'image'), false);
  assert.equal(needsConfirm('never', 'video'), false);
});

test('η απόφαση καθαρισμού ακολουθεί τη λειτουργία', () => {
  assert.equal(shouldScrub('always', false), true);
  assert.equal(shouldScrub('never', true), false);
  assert.equal(shouldScrub('ask', true), true);
  assert.equal(shouldScrub('ask', false), false);
});

test('τύπος και μέγεθος', () => {
  assert.equal(kindOf('image/jpeg'), 'image');
  assert.equal(kindOf('video/mp4'), 'video');
  assert.equal(kindOf('application/pdf'), 'other');
  assert.equal(kindOf(null), 'other');
  assert.equal(sizeOk(MAX_ATTACH_BYTES), true);
  assert.equal(sizeOk(MAX_ATTACH_BYTES + 1), false);
  assert.equal(sizeOk(0), false);
  assert.equal(sizeOk(NaN), false);
});

test('οι κατηγορίες είναι δηλωμένες και σταθερές', () => {
  assert.ok(STRIP_CATEGORIES.length >= 7);
  assert.ok(STRIP_CATEGORIES.includes('Τοποθεσία GPS'));
});
