import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('./lib.js');

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)),
    `${actual} is not within ${tolerance} of ${expected}`);

test('the page default adds n from 1 to 100', () => {
  const result = S.sigma([0, 1, 0, 0], 1, 100);
  near(result.exact, 5050);
  assert.equal(result.counted, 100);
  near(result.check, 5050);
  assert.equal(result.matches, true);
});

test('the standard closed forms agree with the term-by-term sums', () => {
  for (const [coefficients, first, last] of [
    [[1, 0, 0, 0], 1, 37],
    [[0, 0, 1, 0], 1, 25],
    [[0, 0, 0, 1], 1, 12],
    [[5, -2, 0.5, 0], 3, 40],
    [[0, 1, 0, 0], 11, 20]
  ]) {
    const result = S.sigma(coefficients, first, last);
    assert.equal(result.matches, true, `closed form matches for ${coefficients} ${first}..${last}`);
  }
});

test('known sums: squares to 5, cubes to 3', () => {
  near(S.sigma([0, 0, 1, 0], 1, 5).exact, 55);
  near(S.sigma([0, 0, 0, 1], 1, 3).exact, 36);
  near(S.sum1(10), 55);
  near(S.sum2(5), 55);
  near(S.sum3(3), 36);
});

test('arithmetic series: 2, 5, 8, 11, 14', () => {
  const result = S.arithmetic(2, 3, 5);
  near(result.last, 14);
  near(result.sum, 40);
  near(result.mean, 8);
});

test('geometric series: 1, 1/2, 1/4, 1/8 and its infinite sum', () => {
  const result = S.geometric(1, 0.5, 4);
  near(result.last, 0.125);
  near(result.sum, 1.875);
  assert.equal(result.converges, true);
  near(result.infinite, 2);
  const growing = S.geometric(1, 2, 5);
  assert.equal(growing.converges, false);
  near(growing.sum, 31);
  const flat = S.geometric(3, 1, 4);
  near(flat.sum, 12);
});

test('partial sums of n from 1 to 5 are the triangular numbers', () => {
  const rows = S.partialSums([0, 1, 0, 0], 1, 5, 1);
  assert.deepEqual(rows.map(row => row.total), [1, 3, 6, 10, 15]);
  assert.deepEqual(rows.map(row => row.n), [1, 2, 3, 4, 5]);
  const everySecond = S.partialSums([0, 1, 0, 0], 1, 5, 2);
  assert.deepEqual(everySecond.map(row => row.n), [1, 3, 5]);
});

test('impossible ranges and non-whole indices are refused', () => {
  assert.throws(() => S.sigma([0, 1, 0, 0], 10, 5), /BAD_RANGE/);
  assert.throws(() => S.sigma([0, 1, 0, 0], 1.5, 5), /INVALID_INPUT/);
  assert.throws(() => S.sigma([0, 1, 0, 0], 1, 200000), /TOO_MANY_TERMS/);
  assert.throws(() => S.arithmetic(1, 1, 0), /INVALID_INPUT/);
  assert.throws(() => S.geometric(1, 0.5, 2.5), /INVALID_INPUT/);
  assert.throws(() => S.sigma([0, 1, 0], 1, 5), /INVALID_INPUT/);
});

test('every mode returns the number of values the CLI prints', () => {
  assert.equal(S.calculate('sigma', [0, 1, 0, 0, 1, 100]).length, 3);
  assert.equal(S.calculate('arith', [2, 3, 5]).length, 3);
  assert.equal(S.calculate('geo', [1, 0.5, 4]).length, 4);
  assert.equal(S.calculate('partials', [0, 1, 0, 0, 1, 5, 1]).length, 5);
  assert.throws(() => S.calculate('nope', [1]), /UNKNOWN_MODE/);
});
