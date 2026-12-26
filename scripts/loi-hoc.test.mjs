/** Lối học của buổi FLM (HSF302, SBA301): buổi nào cũng có chỗ học thật, bài đích nào cũng tồn tại và đã đăng. */
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { docLoiHoc, napKhoaDich } from './lib/academy-loi-hoc.mjs';
import { ganMuc0Flm } from './lib/academy-muc0-flm.mjs';

const goc = path.resolve(import.meta.dirname, '../content'); const dir = path.join(goc, 'academy');
for (const ma of readdirSync(path.join(dir, '_loi-hoc')).map((f) => f.replace('.mjs', ''))) {
  test(`${ma}: mọi bài đích đều có thật, không buổi nào khai hai lần`, async () => {
    const loi = await docLoiHoc(dir, ma); const dich = await napKhoaDich(goc, new Set(loi.flatMap(([, b]) => b.map((x) => x.split('/')[0]))));
    assert.deepEqual(loi.flatMap(([n, b]) => b.filter((x) => !dich.get(x.split('/')[0])?.bai.has(x.split('/')[1])).map((x) => `buổi ${n}: ${x}`)), []);
    assert.equal(new Set(loi.map(([n]) => n)).size, loi.length);
    for (const [n, b, g] of loi) { assert.ok(b.length, `buổi ${n} trống`); if (g) assert.equal(g.split('|||').length, 2, `buổi ${n}: ghi chú thiếu một thứ tiếng`); }
  });
  test(`${ma}: sau khi ghép, không buổi nào còn "sẽ bổ sung sau"; mã và thứ tự bài giữ nguyên`, async () => {
    const f = path.join(dir, `${ma}.mjs`); const spec = await ganMuc0Flm((await import(f)).default, f);
    const goiFlm = (await import(path.join(dir, '_khoa-flm', `${ma}.mjs`))).default.flatMap((s) => s.lessons); const buoi = spec.sections.flatMap((s) => s.lessons).filter((l) => /-flm-b\d+$/.test(l.slug));
    assert.deepEqual(buoi.map((l) => l.slug), goiFlm.filter((l) => /-flm-b\d+$/.test(l.slug)).map((l) => l.slug));
    assert.deepEqual(buoi.filter((l) => /video cho buổi này: sẽ bổ sung sau/.test(l.content)).map((l) => l.slug), []);
    // Khối link không phải bài giảng: không được đẩy buổi nào qua ngưỡng "đã soạn" 4.000 byte của trang khoá.
    const B = (l) => Buffer.byteLength(l.content); const goc0 = new Map(goiFlm.map((l) => [l.slug, B(l)]));
    assert.deepEqual(buoi.filter((l) => B(l) >= 4000 && goc0.get(l.slug) < 4000).map((l) => `${l.slug} ${B(l)}`), []);
    for (const l of buoi) { const t = l.content; assert.equal((t.match(/<div/g) || []).length, (t.match(/<\/div>/g) || []).length, l.slug); assert.match(t, /learn\?lessonSlug=/, l.slug); }
  });
}
