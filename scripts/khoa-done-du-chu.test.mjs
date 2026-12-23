/** Khoá có dấu DONE (đỏ hay xanh) không được còn bài chỉ có đề cương "đang soạn": có video vẫn chưa đủ (DONECHU2312). */
import assert from 'node:assert/strict'; import fs from 'node:fs'; import test from 'node:test'; import { fileURLToPath, pathToFileURL } from 'node:url';
const goc = fileURLToPath(new URL('..', import.meta.url));
test('khoá DONE ở /courses: mọi bài đã có bài giảng thật', async () => {
  const so = [...fs.readFileSync(goc + 'frontend/src/lib/khoaDu100.ts', 'utf8').matchAll(/^\s+'?([a-z0-9-]+)'?: \{ mau: '(?:do|xanh)'/gm)].map((m) => m[1]);
  assert.ok(so.length > 30, 'không đọc được sổ DONE');
  const thieu = []; let xet = 0;
  for (const s of so) {
    const f = `${goc}content/courses/${s}.mjs`; if (!fs.existsSync(f)) continue; // môn Academy ghép chương lúc seed, kiểm riêng
    xet++; const d = (await import(pathToFileURL(f).href)).default;
    const n = (d.sections ?? d.course.sections).flatMap((c) => c.lessons ?? []).filter((l) => /This lesson is being written/.test(l.content ?? '')).length;
    if (n) thieu.push(`${s}: ${n} bài còn là đề cương`);
  }
  assert.ok(xet > 20); assert.deepEqual(thieu, []);
});
