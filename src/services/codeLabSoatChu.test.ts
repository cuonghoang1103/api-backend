/** Chốt chữ của đề Code Lab phía máy chủ (LOIMAY2412). `npx tsx --test src/services/codeLabSoatChu.test.ts` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chanDeLoiChu, soatChuDe } from './codeLabSoatChu.js';

const tot = { title: 'Tốt', examples: [{ input: '1 2', output: '3', explanation: '1 + 2 = 3' }], hints: ['Add the two numbers.'] };
const thoai = { title: 'Thoại', examples: [], hints: ['ok', 'Use a loop. Wait, let me correct that.'], outputSpec: 'Hmm. Let me re-check.' };
const so = { title: 'Số', examples: [{ input: '', output: '80', explanation: '20 + 50 = 80' }] };

test('đề sạch thì qua', async () => { assert.deepEqual(await soatChuDe([tot]), []); await chanDeLoiChu([tot]); await chanDeLoiChu([]); });

test('báo đúng thứ tự, tên đề và chỗ sai', async () => {
  const r = await soatChuDe([tot, thoai, so]);
  assert.deepEqual(r.map((x) => [x.thu, x.title, x.loi.length]), [[2, 'Thoại', 2], [3, 'Số', 1]]);
  assert.match(r[0].loi.join('|'), /outputSpec/); assert.match(r[0].loi.join('|'), /hints 2/); assert.match(r[1].loi[0], /ví dụ 1: phép tính/);
});

test('lỗi trả cho admin: mã, 400, mỗi đề một dòng', async () => {
  await assert.rejects(chanDeLoiChu([tot, thoai, so]), (e: Error & { statusCode?: number; code?: string }) => {
    assert.equal(e.statusCode, 400); assert.equal(e.code, 'CODELAB_LOI_CHU');
    const dong = e.message.split('\n'); assert.equal(dong.length, 3); assert.match(dong[0], /Chưa lưu đề nào\. 2 trên 3 đề/); assert.match(dong[1], /^Đề 2 "Thoại"/); assert.match(dong[2], /^Đề 3 "Số"/);
    return true;
  });
});
