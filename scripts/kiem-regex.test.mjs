/**
 * Chặn regex chạy chậm hơn tuyến tính lọt lại vào src/ (REGEXTREO2312). Đỏ thì chọn một:
 *   1. viết lại: `src/utils/chuTuyenTinh.ts`, `src/utils/xmlTuyenTinh.ts` có sẵn các phép hay dùng; hay gặp nhất là thêm `(?<!X)` trước một `X+` đứng đầu,
 *      đổi `[^>]` thành `[^<>]`, gộp khoảng trắng trước rồi mới dò. `(?<!…)` chỉ dùng ở mã chạy trên máy chủ: trình duyệt cũ không đọc được;
 *   2. chữ vào đó không tới từ người dùng, hoặc đã cắt trần ngay trước: thêm vào `scripts/regex-mien.json` dưới đúng lý do.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { docMien, doTatCa, layRegex } from './_quet-regex.mjs';

test('không có regex chậm hơn tuyến tính nào chưa được xem', async () => {
  const mien = docMien(); const da = new Set(); const co = new Set();
  for (const [lyDo, tep] of Object.entries(mien)) { assert.ok(lyDo.length > 20, 'mỗi nhóm miễn phải nói lý do'); for (const [t, ds] of Object.entries(tep)) for (const r of ds) da.add(`${t}\t${r}`); }
  const ds = await layRegex(); assert.ok(ds.length > 4000);
  for (const x of ds) co.add(`${x.tep}\t${x.re}`);
  assert.deepEqual([...da].filter((k) => !co.has(k)), [], 'mục miễn không còn trong mã ⇒ xoá khỏi scripts/regex-mien.json');
  const moi = ds.filter((x) => !da.has(`${x.tep}\t${x.re}`)); const cham = await doTatCa(moi.map((x) => x.re));
  assert.deepEqual(moi.filter((x) => cham.has(x.re)).map((x) => `${x.tep}:${x.dong} ${x.re}`), []);
});

test('bộ đo: bắt được bình phương, không báo nhầm regex tuyến tính', async () => {
  const cham = await doTatCa(['/\\s+$/', '/<[^>]+>/g', '/[.,]+$/', '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/', '/<[^<>]+>/g', '/(?<!\\s)\\s+$/', '/^[a-z]+$/', '/\\babc\\b/i', '/[ \\t]+/g']);
  assert.deepEqual([...cham.keys()].sort(), ['/<[^>]+>/g', '/[.,]+$/', '/\\s+$/', '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/'].sort());
});
