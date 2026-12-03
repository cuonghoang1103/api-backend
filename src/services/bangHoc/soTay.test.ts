/** npx tsx --test src/services/bangHoc/soTay.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layJson, rutChu } from './soTay.service.js';

test('rút chữ từ HTML bài học', () => {
  const t = rutChu('<h2>Git</h2><p>Lệnh&nbsp;<code>git add</code> &lt;file&gt;</p><script>x()</script><style>.a{}</style>');
  assert.equal(t, 'Git\nLệnh git add <file>');
});

test('lấy JSON kể cả khi model bọc ```json và nói thêm', () => {
  assert.deepEqual(layJson<{ a: number }>('Đây:\n```json\n{"a":1}\n```'), { a: 1 });
  assert.equal(layJson('không có json'), null);
  assert.equal(layJson('{hỏng'), null);
});
