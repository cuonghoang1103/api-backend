/** WEB-51: tải lại trang vẫn còn đáp án; đề đổi thì bỏ bản nhớ cũ. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { dauDe, demDaLam, docBaiLam, ghiBaiLam, quenBaiLam } from './nhoBaiLam';

test('ghi, đọc lại, quên, và không gán đáp án cũ vào đề mới', () => {
  const kho = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => { kho.set(k, v); }, removeItem: (k: string) => { kho.delete(k); } };
  const de = [{ q: 'あ' }, { q: 'い' }];
  ghiBaiLam('dekiru', 'b1-q1', dauDe(de), { vals: ['a', ''], checked: true });
  assert.deepEqual(docBaiLam('dekiru', 'b1-q1', dauDe(de)), { vals: ['a', ''], checked: true });
  assert.equal(docBaiLam('dekiru', 'b1-q1', dauDe([...de, { q: 'う' }])), null);
  assert.equal(docBaiLam('ielts', 'b1-q1', dauDe(de)), null);
  quenBaiLam('dekiru', ['b1-q1']);
  assert.equal(kho.size, 0);
  kho.set('dekiru:lam:x', '{hỏng');
  assert.equal(docBaiLam('dekiru', 'x', dauDe(de)), null);
});

test('đếm số câu đang làm dở của từng loại bài (WEB-57: "Đang làm 2/10")', () => {
  const kho = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => { kho.set(k, v); }, removeItem: (k: string) => { kho.delete(k); } };
  const de = [1, 2, 3];
  ghiBaiLam('k', 'dien', dauDe(de), { vals: ['a', ' ', 'b'], checked: false });
  ghiBaiLam('k', 'chon', dauDe(de), { pick: { 0: 1 } });
  ghiBaiLam('k', 'xep', dauDe(de), { done: { 0: true, 2: false }, xep: {} });
  assert.deepEqual(['dien', 'chon', 'xep', 'khong'].map((id) => demDaLam('k', id, de)), [2, 1, 2, 0]);
  assert.equal(demDaLam('k', 'dien', [1, 2]), 0, 'đề đã đổi');
});

test('sửa lời giải, gợi ý, thêm đáp án chấp nhận ⇒ giữ bài làm dở; đổi câu hỏi hay phương án ⇒ bỏ', () => {
  const kho = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => { kho.set(k, v); }, removeItem: (k: string) => { kho.delete(k); } };
  const de = [{ q: 'a', options: ['x', 'y'], correct: 0, why: 'cũ' }];
  const v = { pick: { 0: 1 } };
  ghiBaiLam('k', 'b', dauDe(de), v);
  assert.deepEqual(docBaiLam('k', 'b', dauDe([{ ...de[0], why: 'mới', hint: 'gợi ý' }])), v);
  assert.equal(docBaiLam('k', 'b', dauDe([{ ...de[0], options: ['x', 'z'] }])), null);
  // Bản nhớ ghi bằng mã cũ chỉ có nửa đầu của dấu.
  ghiBaiLam('k', 'b', dauDe(de).split('.')[0], v);
  assert.deepEqual(docBaiLam('k', 'b', dauDe(de)), v);
  assert.equal(docBaiLam('k', 'b', dauDe([{ ...de[0], why: 'mới' }])), null);
  // Đề đã sửa mà vẫn hợp: khai dấu cũ theo id.
  ghiBaiLam('k', 't5d3-mao-tu-chon', '12dwrnq', v);
  assert.deepEqual(docBaiLam('k', 't5d3-mao-tu-chon', dauDe(de)), v);
});
