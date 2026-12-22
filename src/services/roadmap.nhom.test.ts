/** npx tsx --test src/services/roadmap.nhom.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { demBuoc, LUAT_LO_TRINH, nhomLoTrinh, quyXong } from './roadmap.nhom.js';

const buocCua = (slug: string) => {
  let id = 0;
  return ROADMAP_SEED.find((r) => r.slug === slug)!.stages.flatMap((s) => s.nodes.map((n) => ({ id: ++id, stageLabel: s.label, title: n.title })));
};

it('mọi luật trỏ đúng chặng + bước có trong seed; bước giữ lại không tự bị ẩn', () => {
  for (const [slug, luat] of Object.entries(LUAT_LO_TRINH)) {
    const co = new Set(buocCua(slug).map((b) => `${b.stageLabel} › ${b.title}`));
    for (const [chang, l] of Object.entries(luat)) {
      for (const t of [...(l.chonMot ?? []), ...Object.entries(l.trung ?? {}).flat()]) assert.ok(co.has(`${chang} › ${t}`), `${slug}: ${chang} › ${t}`);
      for (const giu of Object.values(l.trung ?? {})) assert.ok(!(giu in (l.trung ?? {})), giu);
      for (const t of l.chonMot ?? []) assert.ok(!(t in (l.trung ?? {})), t);
    }
  }
});

it('backend: học đúng MỘT ngôn ngữ + mọi bước khác ⇒ 100%', () => {
  const b = buocCua('backend');
  const n = nhomLoTrinh('backend', b);
  const ids = b.map((x) => x.id);
  const tong = demBuoc(ids, n);
  const ngonNguKhac = new Set([...n.nhom.keys()].slice(1));
  const xong = quyXong(ids.filter((id) => !ngonNguKhac.has(id) && !n.ve.has(id)), n.ve);
  assert.equal(b.length, 257); // 213 bước học + 2 bước mỗi chặng (21) + chặng dự án tổng hợp (2)
  assert.equal(tong, 257 - 10 - 7); // 10 bước trùng, nhóm 8 ngôn ngữ tính 1
  assert.equal(demBuoc(ids, n, xong), tong);
});

it('dấu "đã xong" ở bước trùng cũ chuyển về bước giữ lại, không đếm đôi', () => {
  const b = buocCua('backend');
  const n = nhomLoTrinh('backend', b);
  const id = (t: string) => b.find((x) => x.title === t)!.id;
  const xong = quyXong([id('C# / .NET'), id('C#'), id('GitLab')], n.ve);
  assert.deepEqual([...xong].sort(), [id('C#'), id('GitLab / Bitbucket')].sort());
  assert.equal(demBuoc(b.map((x) => x.id), n, xong), 2);
});

it('lộ trình không có luật ⇒ đếm như cũ', () => {
  const b = buocCua('java');
  assert.equal(demBuoc(b.map((x) => x.id), nhomLoTrinh('java', b)), b.length);
});
