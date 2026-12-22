import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docTrangGopY } from './gopYKhoa';

test('góp ý hỏng không làm vỡ trang học: null / thiếu items ⇒ null, thiếu số đếm ⇒ mặc định', () => {
  for (const x of [null, undefined, {}, { items: null }, 'loi', []]) assert.equal(docTrangGopY(x), null);
  const d = docTrangGopY({ items: [] })!;
  assert.deepEqual([d.items, d.total, d.page, d.totalPages], [[], 0, 1, 1]);
  assert.equal(docTrangGopY({ items: [{ id: 1 }], total: 5, page: 2, totalPages: 3 })!.total, 5);
});
