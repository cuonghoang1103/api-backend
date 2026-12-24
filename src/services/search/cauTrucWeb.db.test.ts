/** Chạy thật mọi câu SQL dựng kho tìm và số đếm: số bài Code Lab, số đề bằng đúng dữ liệu, đề đã ẩn và bài nháp không lọt. Không có CSDL cục bộ ⇒ bỏ qua. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { prisma } from '../../config/database.js';
import { doiAn } from '../exam/deAn.js';
import { datSoDem, laySoDem } from './cauTrucWeb.js';
import { datKhoChuDe, layKhoChuDe } from './khoaTheoChuDe.js';

const tag = `ct${randomBytes(3).toString('hex')}`; let courseId = 0; let groupId = 0; let anId = 0;
async function coCsdl(): Promise<boolean> {
  try { if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL ?? '').hostname)) return false; await Promise.race([prisma.$queryRaw`SELECT 1 FROM code_tracks LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
}
after(async () => {
  if (anId) await doiAn({ id: anId, an: false }).catch(() => {}); if (courseId) await prisma.course.deleteMany({ where: { id: courseId } }).catch(() => {}); if (groupId) await prisma.codeGroup.deleteMany({ where: { id: groupId } }).catch(() => {});
  datKhoChuDe(null); datSoDem(null); await prisma.$disconnect().catch(() => {});
});
test('kho và số đếm khớp dữ liệu, thứ đã ẩn không lọt', async (t) => {
  if (!(await coCsdl())) { t.skip('không có CSDL cục bộ'); return; }
  const c = await prisma.course.create({ data: { slug: tag, title: `${tag} EN|||${tag} VI`, courseCode: 'ZQX101', isPublished: true, status: 'PUBLISHED' } }); courseId = c.id;
  for (const [i, ten] of ['Chương 1 — Một', 'Chương 2 — Hai'].entries()) { const s = await prisma.courseSection.create({ data: { courseId, title: ten, sortOrder: i } }); const l = await prisma.lesson.create({ data: { sectionId: s.id, title: `${i + 1}.1 — ${tag}`, isPublished: true, content: 'x'.repeat(5000) } }); await prisma.lessonPreview.create({ data: { lessonId: l.id, ngonNgu: 'vi', cauHoi: `vì sao ${tag}khainiem` } }); }
  const de = (title: string, isPublished = true) => prisma.exam.create({ data: { courseId, title, isPublished } }); await de('Đề 1'); await de('Đề nháp', false); anId = (await de('Đề ẩn')).id; await doiAn({ id: anId, an: true });
  const g = await prisma.codeGroup.create({ data: { name: `Nhóm ${tag}`, slug: tag } }); groupId = g.id; const tr = await prisma.codeTrack.create({ data: { groupId, name: `Bộ ${tag}`, slug: tag, language: 'sql' } }); const m = await prisma.codeModule.create({ data: { trackId: tr.id, name: 'M', slug: 'm' } });
  const bai = (slug: string, status: 'PUBLISHED' | 'DRAFT') => prisma.codeExercise.create({ data: { trackId: tr.id, moduleId: m.id, title: slug, slug: `${tag}-${slug}`, language: 'sql', status } }); await bai('a', 'PUBLISHED'); await bai('b', 'PUBLISHED'); await bai('c', 'DRAFT');
  datSoDem(null); const d = (await laySoDem(20_000))!; assert.ok(d, 'không đọc được số đếm'); assert.deepEqual(d.de.mon.ZQX101?.loai, { FE: 1 }); assert.deepEqual(d.codeLab.bo.find((b) => b.slug === tag)?.bai, 2); assert.ok(d.codeLab.nhom.includes(`Nhóm ${tag}`)); assert.equal(d.codeLab.bai, await prisma.codeExercise.count({ where: { status: 'PUBLISHED', track: { status: 'PUBLISHED' } } }));
  datKhoChuDe(null); const k = (await layKhoChuDe({ choMs: 30_000 }))!; const x = k.khoa.find((y) => y.slug === tag)!; assert.deepEqual(x.mucLuc.map((y) => [y.ten, y.bai.length]), [['Chương 1 — Một', 1], ['Chương 2 — Hai', 1]]); assert.equal(x.ma, 'ZQX101'); assert.ok(k.chiMuc.co(`${tag}khainiem`), 'ý chính của bài chưa vào chỉ mục');
  const link = k.khac.filter((y) => y.loai === 'de-thi').map((y) => y.link); assert.ok(!link.includes(`/exam/${anId}`), 'đề đã ẩn lọt vào kho'); assert.equal(k.khac.filter((y) => y.link.startsWith(`/code-lab/${tag}/`)).length, 2);
});
