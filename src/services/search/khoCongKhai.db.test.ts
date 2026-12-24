/** Như `khoCongKhai.test.ts` nhưng qua SQL thật. Không có CSDL cục bộ ⇒ bỏ qua. Tự dọn. */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { prisma } from '../../config/database.js';
import { giuMacDinhChoTest } from '../course/cheDoQuyen.js';
import { LOAI_CONG_KHAI } from './khoCongKhai.js';
import { timKienThuc } from '../makerlab/kienThuc.js';

const tag = `ck${randomBytes(4).toString('hex')}`; let khoa = 0; const nguoiIds: number[] = []; const doc = [`${tag}-a`, `${tag}-b`]; const duAn = [900_000_000 + Math.floor(Math.random() * 1e8), 800_000_000 + Math.floor(Math.random() * 1e8)];
after(async () => { await prisma.documentChunk.deleteMany({ where: { documentId: { in: [...doc, ...duAn.map(String), tag.toUpperCase()] } } }).catch(() => {}); await prisma.user.deleteMany({ where: { id: { in: nguoiIds } } }).catch(() => {}); if (khoa) await prisma.course.delete({ where: { id: khoa } }).catch(() => {}); await prisma.$disconnect().catch(() => {}); });
async function coCsdl(): Promise<boolean> {
  try { if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL ?? '').hostname)) return false; await Promise.race([prisma.$queryRaw`SELECT embedding_vec::text FROM document_chunks LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
}
const vec = Array.from({ length: 384 }, (_, i) => (i % 7) / 50 + 0.01); const nhung = async () => [vec];

test('SQL thật: chat không đọc được sổ robot của ai, lời giải, bài chưa xuất bản; robot vẫn đọc sổ của đúng dự án mình', async (t) => {
  if (!(await coCsdl())) { t.skip('không có CSDL cục bộ'); return; }
  giuMacDinhChoTest(); const { aiService } = await import('../ai.service.js');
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
  const v = JSON.stringify(await (aiService as any).traTheoVector([...LOAI_CONG_KHAI], 10, 'vong lap', undefined, nhung)); assert.doesNotMatch(v, xau); assert.match(v, /Bien dem trong vong lap/);
  // Khoá trả phí: khách và người chưa mua không nhận, người đã ghi danh, đã trả tiền hoặc tài khoản Pro thì nhận.
  await prisma.course.update({ where: { id: c.id }, data: { accessType: 'PAID', isFree: false, price: 100000 } });
  const nguoi = async (ten: string, them: object) => { const u = await prisma.user.create({ data: { username: `${tag}-${ten}`, email: `${tag}-${ten}@e2e.invalid`, password: 'x', emailVerified: true, ...them } }); nguoiIds.push(u.id); return u.id; };
  const thuong = await nguoi('thuong', {}); const pro = await nguoi('pro', { isPro: true, proExpiresAt: new Date(Date.now() + 864e5) }); const hoi = async (u?: number) => JSON.stringify(await (aiService as any).traTheoVector(['khoa-hoc'], 10, `${M} vong lap`, u, nhung));
  assert.doesNotMatch(await hoi(), /Bien dem trong/, 'khách nhận bài trả phí'); assert.doesNotMatch(await hoi(thuong), /Bien dem trong/, 'tài khoản thường nhận bài trả phí'); assert.match(await hoi(pro), /Bien dem trong/);
  const so = await timKienThuc(duAn[0]!, 'so tay robot vong lap', 10); assert.equal(so.length, 1); assert.match(so[0]!.noiDung, new RegExp(`${tag}RIENG`));
});
