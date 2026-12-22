import test from 'node:test';
import assert from 'node:assert/strict';
import { khoaCua, laTep } from './kiem-link-tai.mjs';

test('khoá R2 rút từ URL: bỏ truy vấn, dấu câu, thực thể HTML, %xx', () => {
  const g = 'https://media.cuongthai.com/';
  assert.equal(khoaCua(`${g}files/a/b.zip?v=1#x`), 'files/a/b.zip');
  assert.equal(khoaCua(`${g}files/a/b.zip.`), 'files/a/b.zip');
  assert.equal(khoaCua(`${g}files/a/x&amp;y.pdf`), 'files/a/x&y.pdf');
  assert.equal(khoaCua(`${g}files/a/%C4%91e.pdf`), 'files/a/đe.pdf');
});
test('link còn biến hoặc chữ ví dụ thì bỏ qua', () => {
  for (const u of ['${R2}/x.zip', 'files/…/x.zip', 'files/&lt;ten&gt;.zip', '']) assert.equal(khoaCua('https://media.cuongthai.com/' + u), null, u);
});
test('hằng thư mục gốc không tính là tệp', () => {
  assert.equal(laTep('files/academy/PG/labs/v1'), false);
  assert.equal(laTep('files/academy/PG/labs/v1/'), false);
  assert.equal(laTep('files/academy/PG/labs/v1/lab9-start.sql'), true);
});
