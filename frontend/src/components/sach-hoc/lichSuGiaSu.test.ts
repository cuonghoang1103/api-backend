/**
 * Lưu hội thoại gia sư theo trang (mục 87, 21/12/2026).
 *   node --experimental-strip-types --no-warnings --test src/components/sach-hoc/lichSuGiaSu.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error — Node chạy thẳng tệp .ts (strip-types) nên phải ghi đuôi .ts; tsc của Next không cho.
import { docLichSu, ghiLichSu, vaLuot, khoaLichSu, LOI_GIAN_DOAN, TOI_DA_LUOT } from './lichSuGiaSu.ts';

function khoGia() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); }, m };
}

test('ghi rồi đọc lại: giữ câu hỏi + câu trả lời, đánh dấu lượt cũ', () => {
  const kho = khoGia();
  const k = khoaLichSu('ielts', 'l:d2-doc');
  ghiLichSu(k, [{ id: 'a', q: 'Skimming là gì?', a: 'Đọc lướt…', ask: { label: 'Skimming là gì?' } }], kho, 1000);
  const ra = docLichSu(k, kho, 2000);
  assert.equal(ra.length, 1);
  assert.equal(ra[0].a, 'Đọc lướt…');
  assert.equal(ra[0].cu, true);
  assert.deepEqual(ra[0].ask, { label: 'Skimming là gì?' });
});

test('lượt đang soạn dở lúc tải lại ⇒ thành lỗi "bị gián đoạn", vẫn giữ câu hỏi để hỏi lại', () => {
  const kho = khoGia();
  const k = khoaLichSu('ielts', 'l:d2-doc');
  ghiLichSu(k, [{ id: 'a', q: 'Câu 1', a: null, ask: { label: 'Câu 1', cauHoi: 'Câu 1' } }], kho, 1000);
  const ra = docLichSu(k, kho, 2000);
  assert.equal(ra[0].err, LOI_GIAN_DOAN);
  assert.equal(ra[0].ask?.cauHoi, 'Câu 1');
});

test('mỗi trang một khoá riêng; quá 14 ngày thì bỏ; rỗng thì xoá khoá', () => {
  const kho = khoGia();
  ghiLichSu(khoaLichSu('ielts', 'l:a'), [{ q: 'x', a: 'y' }], kho, 0);
  assert.equal(docLichSu(khoaLichSu('ielts', 'l:b'), kho, 1).length, 0);
  assert.equal(docLichSu(khoaLichSu('ielts', 'l:a'), kho, 15 * 24 * 3600 * 1000).length, 0);
  ghiLichSu(khoaLichSu('ielts', 'l:c'), [{ q: 'x', a: 'y' }], kho, 0);
  ghiLichSu(khoaLichSu('ielts', 'l:c'), [], kho, 0);
  assert.equal(kho.m.has(khoaLichSu('ielts', 'l:c')), false);
});

test('giữ tối đa 30 lượt gần nhất; JSON hỏng không làm sập', () => {
  const kho = khoGia();
  const k = khoaLichSu('ielts', 'l:a');
  ghiLichSu(k, Array.from({ length: 40 }, (_, i) => ({ q: `q${i}`, a: 'a' })), kho, 0);
  const ra = docLichSu(k, kho, 1);
  assert.equal(ra.length, TOI_DA_LUOT);
  assert.equal(ra[0].q, 'q10');
  kho.setItem(k, '{hỏng');
  assert.deepEqual(docLichSu(k, kho, 1), []);
});

test('vá đúng lượt theo id (câu trả lời về muộn không đè lượt khác)', () => {
  const ds = [{ id: '1', q: 'a', a: null }, { id: '2', q: 'b', a: null }];
  const ra = vaLuot(ds, '1', { a: 'xong' });
  assert.equal(ra[0].a, 'xong');
  assert.equal(ra[1].a, null);
});
