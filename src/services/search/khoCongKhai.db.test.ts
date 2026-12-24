/** Như `khoCongKhai.test.ts` nhưng qua SQL thật. Không có CSDL cục bộ ⇒ bỏ qua. Tự dọn. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { prisma } from '../../config/database.js';
import { LOAI_CONG_KHAI } from './khoCongKhai.js';
import { timKienThuc } from '../makerlab/kienThuc.js';

const tag = `ck${randomBytes(4).toString('hex')}`; let khoa = 0; const doc = [`${tag}-a`, `${tag}-b`]; const duAn = [900_000_000 + Math.floor(Math.random() * 1e8), 800_000_000 + Math.floor(Math.random() * 1e8)];
after(async () => { await prisma.documentChunk.deleteMany({ where: { documentId: { in: [...doc, ...duAn.map(String), tag.toUpperCase()] } } }).catch(() => {}); if (khoa) await prisma.course.delete({ where: { id: khoa } }).catch(() => {}); await prisma.$disconnect().catch(() => {}); });
async function coCsdl(): Promise<boolean> {
  try { if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL ?? '').hostname)) return false; await Promise.race([prisma.$queryRaw`SELECT embedding_vec::text FROM document_chunks LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
}
const vec = Array.from({ length: 384 }, (_, i) => (i % 7) / 50 + 0.01); const nhung = async () => [vec];

test('SQL thật: chat không đọc được sổ robot của ai, lời giải, bài chưa xuất bản; robot vẫn đọc sổ của đúng dự án mình', async (t) => {
  if (!(await coCsdl())) { t.skip('không có CSDL cục bộ'); return; }
  const { aiService } = await import('../ai.service.js');
  const than = 'Bien dem trong vong lap tang dan toi khi het mang, moi luot in ra mot phan tu de nguoi hoc theo doi.'; const c = await prisma.course.create({ data: { slug: tag, title: tag, isPublished: true, status: 'PUBLISHED' } }); khoa = c.id;
  const s = await prisma.courseSection.create({ data: { courseId: c.id, title: 'Chuong 1' } });
  const bai = async (title: string, o: object, content: string) => (await prisma.lesson.create({ data: { sectionId: s.id, title, slug: `${tag}-${title.length}`, isPublished: true, lessonType: 'VIDEO', content, ...o } })).id;
  const b1 = await bai('Vong lap', {}, `<p>${than}</p><details>${tag}DAPAN la C</details>`); const b2 = await bai('Chữa trọn đề PE số 1', {}, `<p>${tag}DAPAN ${than}</p>`); const b3 = await bai('An', { isPublished: false }, `<p>${tag}RIENG ${than}</p>`);
  const nap = async (documentId: string, documentType: string, content: string, lessonId?: number) => { const r = await prisma.documentChunk.create({ data: { documentId, documentType, content, chunkIndex: 0, metadata: lessonId ? { lessonId } : {} } }); await prisma.$executeRawUnsafe('UPDATE document_chunks SET embedding_vec = $1::vector WHERE id = $2', `[${vec.join(',')}]`, r.id); };
  const M = tag.toUpperCase();
  await nap(M, 'khoa-hoc', `[${M} · Chuong 1 · Vong lap]\n${than}`, b1); await nap(M, 'khoa-hoc', `[${M} · Chuong 1 · Vong lap]\n${tag}DAPAN la C`, b1); await nap(M, 'khoa-hoc', `[x]\n${tag}DAPAN ${than}`, b2); await nap(M, 'khoa-hoc', `[x]\n${tag}RIENG ${than}`, b3);
  for (const l of ['personal_bio', 'custom', 'loai-la']) await nap(doc[0]!, l, `${tag}RIENG ghi chu ca nhan vong lap`);
  await nap(String(duAn[0]), 'maker_kb', `${tag}RIENG so tay robot cua chu thu nhat ve vong lap`); await nap(String(duAn[1]), 'maker_kb', `${tag}KHAC so tay robot cua chu thu hai ve vong lap`);
  const xau = new RegExp(`${tag}(RIENG|KHAC|DAPAN)`);
  for (const l of [undefined, 'maker_kb', 'personal_bio', 'custom', 'loai-la', 'khoa-hoc']) assert.doesNotMatch(await aiService.getRAGContext(l, 10, 'vong lap'), xau, String(l));
  const v = JSON.stringify(await (aiService as any).traTheoVector([...LOAI_CONG_KHAI], 10, 'vong lap', nhung)); assert.doesNotMatch(v, xau); assert.match(v, /Bien dem trong vong lap/);
  const so = await timKienThuc(duAn[0]!, 'so tay robot vong lap', 10); assert.equal(so.length, 1); assert.match(so[0]!.noiDung, new RegExp(`${tag}RIENG`));
});
