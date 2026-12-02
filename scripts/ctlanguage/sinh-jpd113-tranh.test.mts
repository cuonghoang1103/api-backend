import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docSo, docGio, docTuoi } from './sinh-jpd113-tranh.mts';

test('docSo — giá tiền đề JPD113 (biến âm + tách 万)', () => {
  const bang: Array<[number, string]> = [
    [600, 'ろっぴゃく'], [800, 'はっぴゃく'], [300, 'さんびゃく'], [3000, 'さんぜん'], [8000, 'はっせん'], [1000, 'せん'], [100, 'ひゃく'],
    [3600, 'さんぜん ろっぴゃく'], [4700, 'よんせん ななひゃく'], [6300, 'ろくせん さんびゃく'], [8300, 'はっせん さんびゃく'], [8600, 'はっせん ろっぴゃく'],
    [10600, 'いちまん ろっぴゃく'], [13800, 'いちまん さんぜん はっぴゃく'], [35900, 'さんまん ごせん きゅうひゃく'], [49800, 'よんまん きゅうせん はっぴゃく'],
    [89800, 'はちまん きゅうせん はっぴゃく'], [135000, 'じゅうさんまん ごせん'], [690000, 'ろくじゅうきゅうまん'], [10000, 'いちまん'],
    [10000000, 'いっせんまん'], [1234, 'せん にひゃく さんじゅう よん'],
  ];
  for (const [n, k] of bang) assert.equal(docSo(n), k, String(n));
});
test('docGio', () => {
  assert.equal(docGio(6, 0), 'ごぜん ろくじ'); assert.equal(docGio(23, 30), 'ごご じゅういちじはん');
  assert.equal(docGio(16, 0), 'ごご よじ'); assert.equal(docGio(19, 0), 'ごご しちじ'); assert.equal(docGio(9, 30), 'ごぜん くじはん');
  assert.equal(docGio(12, 0), 'ごご じゅうにじ'); assert.equal(docGio(0, 0), 'ごぜん じゅうにじ');
});
test('docTuoi', () => {
  const bang: Array<[number, string]> = [[20, 'はたち'], [23, 'にじゅうさんさい'], [21, 'にじゅういっさい'], [18, 'じゅうはっさい'], [10, 'じゅっさい'], [30, 'さんじゅっさい'], [1, 'いっさい'], [8, 'はっさい'], [19, 'じゅうきゅうさい']];
  for (const [n, k] of bang) assert.equal(docTuoi(n), k, String(n));
});
