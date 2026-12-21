// Sanity checks for the cost calculator engine (lib/estimate.ts).
// Run: npm test   (uses Node's built-in TypeScript type stripping)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate, defaultInputs, sanitizeInputs, FIELDS } from '../lib/estimate.ts';

const SERVICES = ['roofing', 'bathroom-remodeling', 'window-replacement'];

test('default estimates land in published national ranges', () => {
  const ranges = { roofing: [9000, 30000], 'bathroom-remodeling': [9000, 32000], 'window-replacement': [5000, 15000] };
  for (const s of SERVICES) {
    const e = estimate(s, defaultInputs(s));
    assert.ok(e.low < e.high, `${s} low < high`);
    assert.ok(e.low >= ranges[s][0] && e.high <= ranges[s][1], `${s} ${e.low}-${e.high} within ${ranges[s]}`);
    const lowSum = e.items.reduce((a, i) => a + i.low, 0);
    assert.ok(Math.abs(lowSum - e.low) <= 500 + e.items.length * 25, `${s} items add up to total`);
  }
});

test('local cost factor scales the estimate', () => {
  for (const s of SERVICES) {
    const base = estimate(s, defaultInputs(s), 1);
    const pricey = estimate(s, defaultInputs(s), 1.2);
    assert.ok(pricey.high > base.high, `${s} higher in a pricier metro`);
  }
});

test('upgrades raise the price', () => {
  const roof = defaultInputs('roofing');
  assert.ok(estimate('roofing', { ...roof, material: 'standing-seam' }).high > estimate('roofing', roof).high);
  const bath = defaultInputs('bathroom-remodeling');
  assert.ok(estimate('bathroom-remodeling', { ...bath, movePlumbing: 'yes' }).high > estimate('bathroom-remodeling', bath).high);
  const win = defaultInputs('window-replacement');
  assert.ok(estimate('window-replacement', { ...win, glass: 'impact' }).high > estimate('window-replacement', win).high);
});

test('sanitizeInputs rejects unknown options and out-of-range numbers', () => {
  for (const s of SERVICES) assert.deepEqual(sanitizeInputs(s, defaultInputs(s)), defaultInputs(s));
  assert.equal(sanitizeInputs('roofing', { ...defaultInputs('roofing'), material: 'gold' }), null);
  assert.equal(sanitizeInputs('roofing', { ...defaultInputs('roofing'), homeSqft: '99999999' }), null);
  assert.equal(sanitizeInputs('window-replacement', null), null);
  assert.ok(FIELDS.roofing.length > 0);
});
