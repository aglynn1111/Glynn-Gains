import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, nextWeights, catchUp } from '../js/logic/progression.js';

const entry = (method, repMax, sets, n) => ({
  method, target: { sets: n, repMin: repMax - 2, repMax },
  sets: sets.map(([weight, reps]) => ({ type: 'working', weight, reps, done: true })),
});

test('double: one set short keeps the same weight', () => {
  const e = entry('double', 8, [[30, 8], [30, 6]], 2);
  assert.equal(evaluate(e).status, 'miss');
  assert.deepEqual(nextWeights(e), [30, 30]);
});

test('double: both hit asks, first set only +2', () => {
  const e = entry('double', 10, [[30, 10], [30, 10]], 2);
  assert.equal(evaluate(e).ask, true);
  assert.deepEqual(nextWeights(e, { choice: 'first', increment: 2 }), [32, 30]);
  assert.deepEqual(nextWeights(e, { choice: 'all', increment: 2.5 }), [32.5, 32.5]);
});

test('double: staggered catches up, no question', () => {
  const e = entry('double', 10, [[32, 10], [30, 10]], 2);
  assert.equal(evaluate(e).status, 'hit-staggered');
  assert.deepEqual(nextWeights(e), [32, 32]);
});

test('double: staggered with second set short stays', () => {
  const e = entry('double', 10, [[32, 10], [30, 8]], 2);
  assert.deepEqual(nextWeights(e), [32, 30]);
});

test('triple stagger 32/30/30 -> 32/32/30 -> 32/32/32', () => {
  assert.deepEqual(catchUp([32, 30, 30]), [32, 32, 30]);
  assert.deepEqual(catchUp([32, 32, 30]), [32, 32, 32]);
});

test('strength: hit suggests +2.5, +5 on request, override wins', () => {
  const e = entry('strength', 6, [[100, 6], [100, 6], [100, 6], [100, 6]], 4);
  assert.deepEqual(nextWeights(e), [102.5, 102.5, 102.5, 102.5]);
  assert.deepEqual(nextWeights(e, { increment: 5 }), [105, 105, 105, 105]);
  assert.deepEqual(nextWeights(e, { override: 1 }), [101, 101, 101, 101]);
});

test('strength: miss keeps weight, offers drop', () => {
  const e = entry('strength', 6, [[100, 6], [100, 6], [100, 5], [100, 6]], 4);
  const ev = evaluate(e);
  assert.equal(ev.status, 'miss');
  assert.deepEqual(ev.options, [-2.5, -5]);
  assert.deepEqual(nextWeights(e), [100, 100, 100, 100]);
  assert.deepEqual(nextWeights(e, { increment: -2.5 }), [97.5, 97.5, 97.5, 97.5]);
});
