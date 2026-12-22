import assert from 'node:assert/strict';
import { test } from 'node:test';
import { taoHangDoi, taoLuotNgay } from './hangDoi.js';

test('hàng đợi: không bao giờ quá 2 việc cùng lúc, việc hỏng vẫn nhả chỗ, đầy thì từ chối', async () => {
  const xep = taoHangDoi(2, 3, () => new Error('DAY')); let dang = 0; let dinh = 0;
  const viec = (hong = false) => () => new Promise<number>((r, l) => { dinh = Math.max(dinh, ++dang); setTimeout(() => { dang--; if (hong) l(new Error('HONG')); else r(1); }, 5); });
  const ds = [xep(viec()), xep(viec(true)), xep(viec()), xep(viec(true)), xep(viec())];
  await assert.rejects(xep(viec()), /DAY/);
  assert.deepEqual((await Promise.allSettled(ds)).map((x) => x.status), ['fulfilled', 'rejected', 'fulfilled', 'rejected', 'fulfilled']);
  assert.equal(dinh, 2); assert.equal(await xep(viec()), 1);
  await assert.rejects(xep(() => { throw new Error('NGAY'); }), /NGAY/); assert.equal(await xep(viec()), 1);
});

test('lượt theo ngày: xin trước, trả lại được, mỗi người một sổ', () => {
  const l = taoLuotNgay(2); assert.deepEqual([l.xin(1), l.xin(1), l.xin(1), l.xin(2)], [true, true, false, true]);
  l.tra(1); assert.equal(l.xin(1), true); assert.equal(l.xin(1), false); l.tra(9); assert.equal(l.xin(9), true);
});
