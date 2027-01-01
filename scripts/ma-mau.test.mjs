import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bangKeMaMau, themMaMau, thuMucMa } from './lib/ma-mau.mjs';

const KHO = { 'khoa-a': { url: 'https://media.cuongthai.com/files/ma-mau/khoa-a-v1.zip', mb: 1.2, tep: 9, bai: ['a-1-1-mo-dau', 'a-1-2-sau'] } };
const bai = (ma) => `<div class="ml-en"><h2>📑 Slides</h2></div>\n<div class="ml-vi"><h2>📑 Slide</h2></div>\n<div class="ml-en"><h2>T</h2><p class="lead">Hi.</p><pre>node ${ma}</pre></div>\n<div class="ml-vi"><h2>T</h2><p class="lead">Chào.</p><pre>node ${ma}</pre></div>`;

test('bài nhắc tệp có trong gói ⇒ đúng một thẻ cho mỗi ngôn ngữ, ngay sau đoạn mở', () => {
  const ra = themMaMau(bai('chay/a-1-1-mo-dau/01.mjs'), 'khoa-a', KHO);
  assert.equal(ra.split('sim-card ma-mau').length - 1, 2);
  assert.match(ra, /<p class="lead">Chào\.<\/p>\n<figure class="sim-card ma-mau">[\s\S]*Tải mã \(1,2 MB\)/);
  assert.match(ra, /<p class="lead">Hi\.<\/p>\n<figure class="sim-card ma-mau">[\s\S]*Download code \(1\.2 MB\)/);
  assert.equal(themMaMau(ra, 'khoa-a', KHO), ra, 'chạy lại không chèn thêm');
});
test('không có trong gói, khoá khác, đường dẫn lạ ⇒ giữ nguyên', () => {
  for (const [ma, k] of [['chay/khac/01.mjs', 'khoa-a'], ['chay/a-1-1-mo-dau/01.mjs', 'khoa-b'], ['x/chay/a-1-1-mo-dau/01.mjs', 'khoa-a']]) {
    const b = bai(ma); assert.equal(themMaMau(b, k, KHO), b);
  }
  assert.equal(themMaMau(null, 'khoa-a', KHO), null);
});
test('bảng kê thật: link đúng kho, số liệu hợp lệ, mỗi khoá có tệp nội dung', () => {
  for (const [k, g] of Object.entries(bangKeMaMau())) {
    assert.match(g.url, new RegExp(`^https://media\\.cuongthai\\.com/files/ma-mau/${k}-v\\d+\\.zip$`));
    assert.ok(g.mb > 0 && g.mb < 30 && g.tep > 0 && g.bai.length > 0, k);
    assert.ok(fs.existsSync(new URL(`../content/courses/${k}.mjs`, import.meta.url)), k);
  }
});
test('thuMucMa không lặp', () => assert.deepEqual(thuMucMa('chay/a-1-2-sau/x chay/a-1-2-sau/y', KHO['khoa-a']), ['a-1-2-sau']));
