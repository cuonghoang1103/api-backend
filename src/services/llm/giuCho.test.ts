import assert from 'node:assert/strict';
import test from 'node:test';
import { batDauLuot, CHAY_CUNG_LUC, DaHuyLuot, dangGiu, datCho, HANG_DOI, QuaNhieuLuot, TOKEN_TAM, uocToken } from './giuCho.js';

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

test('lượt treo quá 20 phút mất cả chỗ hạn mức lẫn làn; trả muộn không làm lệch bộ đếm', async () => {
  let t = 1_000_000; const luc = () => t;
  const treo = await Promise.all(Array.from({ length: CHAY_CUNG_LUC }, () => batDauLuot(8, 5, { luc })));
  const cho = batDauLuot(8, 5, { luc }); await nghi();
  t += 20 * 60_000 + 1; assert.equal(dangGiu(8, t), 0);
  const moi = await batDauLuot(8, 5, { luc }); const nhaCho = await cho; // người chờ trước cũng được vào
  treo.forEach((n) => n());
  const them = await batDauLuot(8, 5, { luc }); let vao = false; const c5 = batDauLuot(8, 5, { luc }).then((n) => { vao = true; return n; });
  await nghi(); assert.equal(vao, false, 'vẫn đúng 3 làn'); moi(); (await c5)(); nhaCho(); them(); assert.equal(dangGiu(8, t), 0);
});

test('người được miễn không xếp hàng, chỉ hỏi khi hết làn; đóng trang thì rời hàng; tắt bằng env', async () => {
  let hoi = 0; const mien = async () => { hoi++; return true; };
  const chay = await Promise.all(Array.from({ length: CHAY_CUNG_LUC }, () => batDauLuot(9, 1, { mien }))); assert.equal(hoi, 0);
  (await batDauLuot(9, 1, { mien }))(); assert.equal(hoi, 1);
  const c = new AbortController(); const cho = batDauLuot(9, 1, { signal: c.signal, mien: async () => { throw new Error('mất CSDL'); } }); await nghi(); c.abort();
  await assert.rejects(cho, DaHuyLuot); await assert.rejects(batDauLuot(9, 1, { signal: c.signal }), DaHuyLuot); assert.equal(dangGiu(9), 3);
  process.env.LLM_CHAY_CUNG_LUC = '0'; try { (await batDauLuot(9, 1))(); } finally { delete process.env.LLM_CHAY_CUNG_LUC; }
  chay.forEach((n) => n());
});

test('huỷ chỗ tạm không xoá chỗ mà một lượt khác đã nhận để chạy', async () => {
  const b = datCho(10); const nha = await batDauLuot(10, 700); b.huy(); assert.equal(dangGiu(10), 700); nha(); assert.equal(dangGiu(10), 0);
});

test('đóng trang trong lúc hỏi quyền miễn xếp hàng thì dừng; báo "đang chờ" bị lỗi không làm mất lượt', async () => {
  const chay = await Promise.all(Array.from({ length: CHAY_CUNG_LUC }, () => batDauLuot(11, 1)));
  const c = new AbortController(); const mien = async () => { c.abort(); return true; };
  await assert.rejects(batDauLuot(11, 1, { signal: c.signal, mien }), DaHuyLuot); assert.equal(dangGiu(11), CHAY_CUNG_LUC);
  const cho = batDauLuot(11, 1, { khiCho: () => { throw new Error('mất kết nối'); } }); await nghi(); chay.forEach((n) => n()); (await cho)(); assert.equal(dangGiu(11), 0);
});

test('đóng trang trước khi vào batDauLuot: trả đúng một chỗ tạm; nhóm chat không đặt chỗ tạm nên không đụng chỗ của lượt khác', async () => {
  const c = new AbortController(); c.abort(); datCho(12); datCho(12);
  await assert.rejects(batDauLuot(12, 1, { nhom: 'chat', signal: c.signal }), DaHuyLuot); assert.equal(dangGiu(12), 2 * TOKEN_TAM);
  await assert.rejects(batDauLuot(12, 1, { signal: c.signal }), DaHuyLuot); assert.equal(dangGiu(12), TOKEN_TAM);
  const nha = await batDauLuot(12, 700); await assert.rejects(batDauLuot(12, 1, { signal: c.signal }), DaHuyLuot); assert.equal(dangGiu(12), 700, 'không đụng lượt đang chạy'); nha();
  datCho(12, Date.now(), 'cv'); await assert.rejects(batDauLuot(12, 1, { signal: c.signal }), DaHuyLuot); assert.equal(dangGiu(12, Date.now(), 'cv'), TOKEN_TAM, 'sổ CV riêng');
});
