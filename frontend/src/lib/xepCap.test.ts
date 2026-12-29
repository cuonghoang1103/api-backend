import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepCap } from './xepCap';

test('mức xếp từ dễ đến khó cho cả ba tiếng, mức lạ đứng cuối', () => {
  assert.deepEqual(xepCap(['N5', 'N1', 'N4', 'N3', 'N2']), ['N5', 'N4', 'N3', 'N2', 'N1']);
  assert.deepEqual(xepCap(['B1', 'C2', 'A1', 'A2', 'C1', 'B2']), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  assert.deepEqual(xepCap(['HSK3', 'HSK 1', 'khác', 'HSK7-9', 'HSK2']), ['HSK 1', 'HSK2', 'HSK3', 'HSK7-9', 'khác']);
});
