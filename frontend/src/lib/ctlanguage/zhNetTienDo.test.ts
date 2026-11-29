/**
 * Tiến độ luyện viết chữ HSK — chạy: npx tsx --test frontend/src/lib/ctlanguage/zhNetTienDo.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ghiLanViet } from './zhNetTienDo';

test('tô theo mẫu KHÔNG tính là nhớ; viết từ trí nhớ sai ≤ 1 nét mới tính', () => {
  let td = ghiLanViet({}, '爱', 0, false);
  assert.deepEqual(td['爱'], { nho: false, sai: 0, lan: 1 });
  td = ghiLanViet(td, '爱', 3, true);
  assert.deepEqual(td['爱'], { nho: false, sai: 0, lan: 2 });
  td = ghiLanViet(td, '爱', 1, true);
  assert.equal(td['爱'].nho, true);
  // Đã nhớ thì một lần viết hỏng sau đó không xoá dấu nhớ; `sai` giữ số ít nhất.
  td = ghiLanViet(td, '爱', 5, true);
  assert.deepEqual(td['爱'], { nho: true, sai: 0, lan: 4 });
});

test('không đụng chữ khác, không sửa đối tượng cũ', () => {
  const cu = { 我: { nho: true, sai: 0, lan: 2 } };
  const moi = ghiLanViet(cu, '你', 2, false);
  assert.deepEqual(moi['我'], cu['我']);
  assert.equal((cu as Record<string, unknown>)['你'], undefined);
});
