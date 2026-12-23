import assert from 'node:assert/strict';
import test from 'node:test';
import { batDauLuot, CHAY_CUNG_LUC, dangGiu, datCho, HANG_DOI, QuaNhieuLuot, TOKEN_TAM, uocToken } from './giuCho.js';

const nghi = () => new Promise((r) => setImmediate(r));

test('datCho: lượt sau thấy chỗ của lượt trước; huỷ hoặc quá 15 giây thì nhả', () => {
  const t = 1_000_000; const a = datCho(1, t); const b = datCho(1, t);
  assert.equal(a.truoc, 0); assert.equal(b.truoc, TOKEN_TAM); assert.equal(datCho(2, t).truoc, 0, 'người khác không liên quan');
  a.huy(); assert.equal(dangGiu(1, t), TOKEN_TAM);
  assert.equal(dangGiu(1, t + 15_001), 0);
});

test('batDauLuot: nhận chỗ tạm chứ không giữ thêm; trả hai lần cũng chỉ tính một', async () => {
  datCho(3); const nha = await batDauLuot(3, 9000); assert.equal(dangGiu(3), 9000);
  nha(); nha(); assert.equal(dangGiu(3), 0);
  const ds = await Promise.all([1, 2, 3].map(() => batDauLuot(3, 1))); // trả thừa ở trên không được làm lệch bộ đếm
  let them = false; const cho = batDauLuot(3, 1).then((n) => { them = true; return n; }); await nghi(); assert.equal(them, false);
  ds[0](); (await cho)(); ds[1](); ds[2]();
});

test(`mỗi người ${CHAY_CUNG_LUC} lượt cùng lúc: thêm thì xếp hàng đúng thứ tự, đầy hàng thì từ chối, người khác không phải chờ`, async () => {
  const chay = await Promise.all(Array.from({ length: CHAY_CUNG_LUC }, () => batDauLuot(4, 1)));
  const thuTu: number[] = [];
  const cho = Array.from({ length: HANG_DOI }, (_, i) => batDauLuot(4, 1).then((n) => { thuTu.push(i); return n; }));
  await assert.rejects(batDauLuot(4, 1), QuaNhieuLuot);
  (await batDauLuot(5, 1))(); (await batDauLuot(4, 1, { nhom: 'chat' }))(); (await batDauLuot(4, 1, { gioiHan: false }))();
  assert.deepEqual(thuTu, []);
  chay.forEach((n) => n()); for (const c of cho) (await c)();
  assert.deepEqual(thuTu, Array.from({ length: HANG_DOI }, (_, i) => i)); assert.equal(dangGiu(4), 0);
});

test('chờ quá hạn: báo lỗi, nhả chỗ, không chiếm lượt của người kế', async () => {
  const chay = await Promise.all(Array.from({ length: CHAY_CUNG_LUC }, () => batDauLuot(6, 5)));
  await assert.rejects(batDauLuot(6, 5, { choMs: 5 }), QuaNhieuLuot); assert.equal(dangGiu(6), 15);
  chay.forEach((n) => n()); (await batDauLuot(6, 5))(); assert.equal(dangGiu(6), 0);
});

test('uocToken: chữ, khối ảnh, trần trả lời', () => {
  assert.equal(uocToken('x'.repeat(400), [{ content: 'y'.repeat(400) }, { content: [{ type: 'image' }, { type: 'text', text: 'z'.repeat(40) }] }], 6000), 100 + 100 + 1510 + 2000);
});
