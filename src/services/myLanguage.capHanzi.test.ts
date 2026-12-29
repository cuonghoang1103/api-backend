/** npx tsx --test src/services/myLanguage.capHanzi.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { xepCapHanzi } from './myLanguage.capHanzi.js';

test('JLPT xếp N5 → N1, nhãn khoá đứng sau', () => {
  assert.deepEqual(xepCapHanzi(['N5', 'N1', 'N4', 'N3', 'N2'], ['JPD123', 'JPD113']), ['N5', 'N4', 'N3', 'N2', 'N1', 'JPD113', 'JPD123']);
});

test('HSK xếp 1 → 6 rồi nhóm 7–9, dù viết liền hay có dấu gạch', () => {
  assert.deepEqual(xepCapHanzi(['HSK7-9', 'HSK4', 'HSK1', 'HSK6', 'HSK2', 'HSK5', 'HSK3']), ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6', 'HSK7-9']);
  assert.deepEqual(xepCapHanzi(['HSK 7–9', 'HSK 2', 'HSK 1']), ['HSK 1', 'HSK 2', 'HSK 7–9']);
});

test('bỏ rỗng, bỏ trùng, cấp lạ xuống cuối', () => {
  assert.deepEqual(xepCapHanzi([null, 'Khác', 'N4', 'N5', 'N5'], ['N4', '', 'JPD113']), ['N5', 'N4', 'Khác', 'JPD113']);
  assert.deepEqual(xepCapHanzi([]), []);
});
