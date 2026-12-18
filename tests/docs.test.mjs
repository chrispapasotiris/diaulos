import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renameSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

function hygiene() {
  try {
    execFileSync(process.execPath, ['scripts/hygiene.mjs'], { stdio: 'pipe' });
    return 0;
  } catch (e) {
    return typeof e.status === 'number' ? e.status : 1;
  }
}

test('η υγιεινή αποτυγχάνει όταν λείπει έγγραφο', () => {
  assert.equal(existsSync('PRIVACY.md'), true, 'δεν υπάρχει PRIVACY.md για να δοκιμαστεί η αφαίρεση');
  renameSync('PRIVACY.md', 'PRIVACY.md.held');
  try {
    assert.notEqual(hygiene(), 0, 'η υγιεινή πέρασε χωρίς PRIVACY.md');
  } finally {
    renameSync('PRIVACY.md.held', 'PRIVACY.md');
  }
});

test('η υγιεινή περνά με πλήρη τεκμηρίωση', () => {
  assert.equal(hygiene(), 0);
});
