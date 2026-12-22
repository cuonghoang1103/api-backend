import assert from 'node:assert/strict';
import { test } from 'node:test';
import { taoGopLuot, taoHangDoi, taoLuotNgay } from './hangDoi.js';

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

test('gộp lượt: bấm lưu dồn chỉ chạy một lần mỗi khoá, không chạy chồng, lượt tới giữa chừng được chạy sau', async () => {
  const nghi = (ms: number) => new Promise((r) => setTimeout(r, ms)); const cho = async (f: () => boolean) => { for (let i = 0; i < 500 && !f(); i++) await nghi(10); assert.ok(f()); };
  const chay: string[] = []; let dang = 0; let dinh = 0; let mo!: () => void; const cua = new Promise<void>((r) => { mo = r; });
  const goi = taoGopLuot<string>(async (k) => { chay.push(k); dinh = Math.max(dinh, ++dang); if (k === 'cham') await cua; dang--; if (k === 'hong') throw new Error('x'); }, 20, 1000);
  for (let i = 0; i < 10; i++) { goi('a'); goi('b'); } await cho(() => chay.length === 2); await nghi(60); assert.deepEqual(chay.sort(), ['a', 'b']);
  chay.length = 0; dinh = 0; goi('cham'); await cho(() => chay.length === 1); goi('cham'); goi('cham'); await nghi(60); assert.equal(chay.length, 1);
  mo(); await cho(() => chay.length === 2); await nghi(60); assert.deepEqual(chay, ['cham', 'cham']); assert.equal(dinh, 1);
  goi('hong'); await cho(() => chay.length === 3); goi('hong'); await cho(() => chay.length === 4); // lượt hỏng không khoá lượt sau
});

test('gộp lượt: lưu liên tục thì vẫn chạy khi tới hạn muộn nhất', async () => {
  let n = 0; const goi = taoGopLuot<number>(async () => { n++; }, 40, 120);
  const h = setInterval(() => goi(1), 10); await new Promise((r) => setTimeout(r, 300)); clearInterval(h); assert.ok(n >= 1, `${n}`);
});
