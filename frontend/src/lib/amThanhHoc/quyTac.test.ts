/** npx tsx --test frontend/src/lib/amThanhHoc/quyTac.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docCaiDat, doanPhat, duocKeu, heSo, KHOA, luocRay, tenMuc, VUA } from './quyTac';

const kho = (o: Record<string, string>) => ({ length: Object.keys(o).length, key: (i: number) => Object.keys(o)[i] ?? null, getItem: (k: string) => o[k] ?? null });

test('mặc định bật, mức Vừa; người từng tắt Âm báo hoặc tắt tiếng cả web vẫn tắt', () => {
  assert.deepEqual(docCaiDat(kho({})), { bat: true, to: VUA, nen: {} });
  assert.equal(docCaiDat(kho({ 'dekiru:am-bao': '1' })).bat, true);
  assert.equal(docCaiDat(kho({ 'dekiru:am-bao': '0' })).bat, false);
  assert.equal(docCaiDat(kho({}), true).bat, false);
  assert.deepEqual(docCaiDat(kho({ 'dekiru:am-bao': '0', [KHOA]: '{"bat":true,"to":85,"nen":{"trongToa":30}}' })), { bat: true, to: 85, nen: { trongToa: 30 } }, 'đã chỉnh ở chỗ mới thì theo chỗ mới');
  assert.deepEqual(docCaiDat(kho({ [KHOA]: '{"bat":true,"to":900,"nen":{"x":"y"}}' })), { bat: true, to: 100, nen: { x: 0 } });
  assert.equal(docCaiDat(kho({ [KHOA]: 'hỏng' })).to, VUA);
});
test('tự nhỏ: giọng đọc còn 1/5; tắt, thu âm, ẩn tab, bài có giờ im hẳn', () => {
  assert.equal(heSo({ bat: true, to: VUA }), 1);
  assert.equal(heSo({ bat: true, to: VUA, giong: true }), 0.2);
  assert.ok(heSo({ bat: true, to: 100 }) > 1 && heSo({ bat: true, to: 5 }) > 0);
  assert.equal(heSo({ bat: true, to: 0 }), 0);
  for (const x of [{ ghiAm: true }, { an: true }, { im: true }, { bat: false }]) assert.equal(heSo({ bat: true, to: 100, giong: true, ...x }), 0);
});
test('tên mức', () => assert.deepEqual([0, 20, VUA, 100].map(tenMuc), ['im', 'nho', 'vua', 'to']));
test('chống dồn', () => {
  assert.ok(duocKeu(1, undefined, 0.1));
  assert.ok(!duocKeu(1.05, 1, 0.1));
  assert.ok(duocKeu(1.11, 1, 0.1));
});
test('khớp hoạt ảnh: sẵn sàng trễ thì nhảy tới đúng chỗ, giảm chuyển động thì phát đoạn ngắn', () => {
  assert.deepEqual(doanPhat(2.5, { tre: 0.5 }), { tu: 0.5, dai: 2 });
  assert.deepEqual(doanPhat(2.5, {}), { tu: 0, dai: 2.5 });
  assert.equal(doanPhat(2.5, { tre: 2.45 }), null);
  assert.deepEqual(doanPhat(2.5, { it: true, gon: [1.5, 2.25], tre: 0.4 }), { tu: 1.5, dai: 0.75 });
});
test('khớp ray: tàu vào chậm dần thì thưa dần, tàu đi thì dày dần, đều nằm trong hoạt ảnh', () => {
  const cach = (d: number[]) => d.slice(1).map((x, i) => x - d[i]);
  const vao = luocRay([0.1, 0.7, 0.2, 1], 1.6, 15, 0.1), di = luocRay([0.6, 0, 0.9, 0.6], 1.3, 6, 0.12);
  assert.ok(vao.length >= 5 && vao.every((t) => t > 0 && t <= 1.6));
  assert.ok(cach(vao).every((x) => x >= 0.1 - 1e-9));
  assert.ok(cach(vao).at(-1)! > cach(vao)[0]);
  assert.ok(cach(di).at(-1)! < cach(di)[0]);
});
