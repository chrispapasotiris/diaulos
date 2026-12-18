import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync('ui/app.mjs', 'utf8');

test('καμία προβλέψιμη γεννήτρια στη διεπαφή', () => {
  assert.equal(src.includes('Math.random('), false);
});

test('η randomHex αρνείται αντί να υποβαθμίσει', () => {
  const i = src.indexOf('function randomHex(');
  assert.ok(i > 0, 'δεν βρέθηκε randomHex');
  const body = src.slice(i, src.indexOf('\n}', i));
  assert.ok(body.includes('throw'), 'λείπει ρητή άρνηση');
  assert.equal(body.includes('Math.random'), false);
});

test('τα αναγνωριστικά μηνυμάτων βγαίνουν από CSPRNG', () => {
  assert.ok(/const id = 'm' \+ at \+ '-' \+ randomHex\(\d+\);/.test(src));
});
