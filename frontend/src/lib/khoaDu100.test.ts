/** npx tsx --test frontend/src/lib/khoaDu100.test.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import { KHOA_DU_100 } from './khoaDu100';

test('chú thích dấu DONE ghi số bài thật dạng N/N, không lẫn ngày vào chỗ số bài', () => {
  for (const [slug, k] of Object.entries(KHOA_DU_100)) {
    const m = /^(\d+)\/(\d+) bài/.exec(k.ghiChu ?? '');
    assert.ok(m, `${slug}: chú thích phải bắt đầu bằng "N/N bài"`);
    assert.equal(m[1], m[2], `${slug}: ${m[0]} nghĩa là chưa đủ, không được gắn DONE`);
    assert.match(k.ngay, /^\d{2}\/\d{2}\/\d{4}$/, slug);
  }
});
