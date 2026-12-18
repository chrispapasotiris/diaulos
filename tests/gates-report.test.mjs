import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function run(args) {
  const out = execFileSync(process.execPath, ['scripts/gates-report.mjs', ...args], { encoding: 'utf8' });
  return { out, report: JSON.parse(readFileSync('target/gates-report.json', 'utf8')) };
}

test('πλήρης δήλωση μόνο χωρίς παραλείψεις', () => {
  const r = run([]);
  assert.equal(r.report.complete, true);
  assert.deepEqual(r.report.skipped, []);
  assert.match(r.out, /πυλες ενταξει/);
});

test('οι παραλείψεις δηλώνονται και η δήλωση δεν είναι πλήρης', () => {
  const r = run(['cargo-deny', 'cargo-audit']);
  assert.equal(r.report.complete, false);
  assert.deepEqual(r.report.skipped, ['cargo-deny', 'cargo-audit']);
  assert.doesNotMatch(r.out, /πυλες ενταξει/);
  assert.match(r.out, /cargo-deny/);
  assert.match(r.out, /cargo-audit/);
});
