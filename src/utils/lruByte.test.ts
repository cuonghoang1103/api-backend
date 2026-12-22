import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byteChuoi, taoLruByte } from './lruByte.js';

test('LRU theo byte: không vượt trần, bỏ mục lâu không dùng, mục quá to không đẩy hết mục khác', () => {
  const l = taoLruByte<string>({ tranByte: 1000, coCua: byteChuoi }); const m = 'x'.repeat(100); // 300 byte một mục
  for (const k of ['a', 'b', 'c']) l.dat(k, m); assert.equal(l.lay('a'), m); l.dat('d', m);
  assert.equal(l.lay('b'), undefined); assert.equal(l.lay('a'), m); assert.ok(l.byte <= 1000);
  l.dat('to', 'y'.repeat(1000)); assert.equal(l.lay('to'), undefined); assert.equal(l.muc, 3);
  l.dat('a', 'ngắn'); assert.equal(l.byte, 300 * 2 + byteChuoi('ngắn'));
  const it = taoLruByte<string>({ tranByte: 1e9, tranMuc: 2, coCua: byteChuoi }); for (let i = 0; i < 9; i++) it.dat(`${i}`, m); assert.equal(it.muc, 2);
});

test('hỏi cùng lúc chỉ tạo một lần; tạo hỏng thì không nhớ', async () => {
  const l = taoLruByte<string>({ tranByte: 1000, coCua: byteChuoi }); let n = 0;
  const tao = async () => { n++; await new Promise((r) => setTimeout(r, 5)); return 'v'; };
  assert.deepEqual(await Promise.all([l.layHoacTao('k', tao), l.layHoacTao('k', tao)]), ['v', 'v']); await l.layHoacTao('k', tao); assert.equal(n, 1);
  await assert.rejects(l.layHoacTao('h', async () => { throw new Error('x'); })); assert.equal(await l.layHoacTao('h', tao), 'v');
});
