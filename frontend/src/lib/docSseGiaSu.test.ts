import assert from 'node:assert/strict';
import test from 'node:test';
import { cauQuaNhieu, docSseGiaSu, laQuaNhieuCau, LoiGiaSu } from './docSseGiaSu';

/** Luồng giả: cắt chuỗi khung thành từng mẩu `co` byte, để khung và chữ có dấu bị đứt giữa chừng như mạng thật. */
const luong = (khung: unknown[], co = 7, tho = '') => {
  const b = new TextEncoder().encode(khung.map((k) => `data: ${JSON.stringify(k)}\n\n`).join(': ka\n\n') + tho);
  return { ok: true, status: 200, body: new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < b.length; i += co) c.enqueue(b.slice(i, i + co)); c.close(); } }) };
};
const doc = async (r: Parameters<typeof docSseGiaSu>[0]) => { const nk: unknown[] = []; const kq = await docSseGiaSu(r, { onChu: (s) => nk.push(s), onCho: (c) => nk.push(c) }); return { kq, nk }; };

test('chờ câu trước, tới lượt, gõ dần, bản cuối thay phần đã gõ', async () => {
  const { kq, nk } = await doc(luong([{ type: 'cho', dang: true }, { type: 'cho', dang: false }, { type: 'delta', text: 'Lời ' }, { type: 'delta', text: 'giảng' }, { type: 'khung-moi' }, { type: 'done', answer: 'Lời giảng đủ', cached: true }]));
  assert.deepEqual(nk, [true, false, 'Lời ', 'Lời giảng']); assert.deepEqual(kq, { answer: 'Lời giảng đủ', cached: true, english: false });
});

test('không có khung cuối: giữ phần đã nhận; rỗng hoặc HTTP lỗi thì ném để nơi gọi lùi', async () => {
  assert.equal((await doc(luong([{ type: 'delta', text: 'dở' }]))).kq.answer, 'dở');
  await assert.rejects(doc(luong([], 7, 'data: hỏng\n\n')), /empty stream/); await assert.rejects(doc({ ok: false, status: 502, body: null }), /HTTP 502/);
});

test('lỗi máy chủ gửi: phân biệt "quá nhiều câu" với lỗi khác', async () => {
  const loi = (code?: string) => doc(luong([{ type: 'cho', dang: true }, { type: 'error', error: 'Đợi nhé', code }])).then(() => null, (e: unknown) => e);
  const a = await loi('AI_QUA_NHIEU_LUOT'); assert.ok(a instanceof LoiGiaSu && laQuaNhieuCau(a)); assert.equal(cauQuaNhieu(a, 'vi'), 'Đợi nhé'); assert.match(cauQuaNhieu(a, 'en'), /^You have several/); assert.equal(laQuaNhieuCau(await loi()), false); assert.equal(laQuaNhieuCau(new Error('x')), false);
});
