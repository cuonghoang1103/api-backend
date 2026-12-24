/** Mọi khoá và môn trong repo: không trùng số chương, vị trí bài và tổng số bài khớp nhau (WEB-66). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docRepo, soatKhoa } from './courses-ra-so-chuong.mjs';

const chuong = (ds) => ds.map((title, i) => ({ title, lessons: [{ slug: `b-${i}` }] }));
test('soatKhoa bắt được số chương lùi, hai ngôn ngữ lệch, tổng ghi sai', () => {
  assert.deepEqual(soatKhoa(chuong(['Chapter 1 — A|||Chương 1 — A', 'Progress Test 1|||Bài kiểm tra 1', 'Chapter 2 — B|||Chương 2 — B']), 3), []);
  assert.match(soatKhoa(chuong(['Chapter 2 — A|||Chương 2 — A', 'Chapter 1 — B|||Chương 1 — B']))[0], /đứng sau/);
  assert.match(soatKhoa(chuong(['Chapter 1 — A|||Chương 2 — A']))[0], /bản Anh/);
  assert.match(soatKhoa(chuong(['Chapter 1 — A|||Chương 1 — A']), 9)[0], /ghi 9, đếm thật 1/);
});

test('toàn bộ nội dung trong repo', async () => {
  const { ra, hong } = await docRepo();
  assert.deepEqual(hong, []); assert.ok(ra.length > 600, `chỉ đọc được ${ra.length} khoá`);
  assert.deepEqual(ra.flatMap((k) => soatKhoa(k.chuong).map((l) => `${k.ten}: ${l}`)), []);
});
