import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWearableImport } from '../src/data/wearableImport.ts';
const row = { metric: 'steps', unit: 'steps', value: 200, recordedAt: '2026-12-17T10:00:00+08:00' };
const run = (r) => validateWearableImport(JSON.stringify({ readings: [r] }));
test('preserves units and normalizes timestamp offsets', () => {
  assert.deepEqual(run(row).readings[0], { ...row, recordedAt: '2026-12-17T02:00:00.000Z' });
});
test('rejects wrong units, timestamp without zone, and invalid numeric values', () => {
  for (const r of [{ ...row, unit: 'min' }, { ...row, recordedAt: '2026-12-17T10:00:00' }, { ...row, value: -1 }, { ...row, value: '200' }]) {
    assert.throws(() => run(r));
  }
});
test('rejects empty or overlong input and never silently accepts unsupported marks', () => {
  for (const r of [[], Array(1001).fill(row), [{ ...row, metric: 'unmapped' }]]) {
    assert.throws(() => validateWearableImport(JSON.stringify({ readings: r })));
  }
});
