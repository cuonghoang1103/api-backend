/**
 * Con số CuongMini nói phải bằng con số trên thẻ khoá: so `docSoLieu` với `GET /courses/chuong-trinh` và `GET /courses` trên CSDL thật. Không có CSDL cục bộ ⇒ bỏ qua.
 *   DATABASE_URL=postgresql://…@localhost/<csdl test> npx tsx --test src/services/search/soLieuKhoa.db.test.ts
 */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, test } from 'node:test';
import express from 'express';
import { prisma } from '../../config/database.js';
import { giuMacDinhChoTest } from '../course/cheDoQuyen.js';
import { chuGio, docSoLieu, tongSoLieu } from './soLieuKhoa.js';

// Đường dẫn để trong biến: tsc của backend không được kéo tệp frontend vào (khác rootDir, bí danh `@/`).
const TEP_CHU = '../../../frontend/src/components/courses/chuong-trinh/chu.js';
const { dinhGio } = (await import(TEP_CHU)) as { dinhGio: (giay: number, nn: 'vi' | 'en') => string };

const tag = `sl-${randomBytes(3).toString('hex')}`; const ids: number[] = []; let sem = 0; let server: import('node:http').Server | undefined;
after(async () => { server?.close(); await prisma.course.deleteMany({ where: { id: { in: ids } } }).catch(() => {}); if (sem) await prisma.semester.delete({ where: { id: sem } }).catch(() => {}); await prisma.$disconnect().catch(() => {}); });
async function coCsdl(): Promise<boolean> {
  try { if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL ?? '').hostname)) return false; await Promise.race([prisma.$queryRaw`SELECT 1 FROM courses LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
}
test('số bài, kỳ, giờ, giá bằng đúng thẻ khoá', async (t) => {
  if (!(await coCsdl())) { t.skip('không có CSDL cục bộ'); return; }
  giuMacDinhChoTest(); const { default: courseRoutes } = await import('../../routes/course.routes.js'); const app = express(); app.use('/c', courseRoutes); server = app.listen(0); const goc = `http://127.0.0.1:${(server.address() as AddressInfo).port}/c`;
  sem = (await prisma.semester.create({ data: { name: 'Học kỳ 5', code: tag, ordinal: 200_000 + Math.floor(Math.random() * 1e9) } })).id;
  const khoa = async (s: string, d: object, bai: Array<{ loai?: string; vi?: string; giay?: number; yt?: string; an?: boolean }>) => {
    const c = await prisma.course.create({ data: { slug: `${tag}-${s}`, title: `${s} EN|||${s} VI`, isPublished: true, status: 'PUBLISHED', totalLessons: bai.filter((b) => !b.an && b.loai !== 'TOOLKIT').length, ...d } }); ids.push(c.id);
    const cs = await prisma.courseSection.create({ data: { courseId: c.id, title: 'A' } }); await prisma.courseSection.create({ data: { courseId: c.id, title: 'B', sortOrder: 1 } });
    for (const [i, b] of bai.entries()) await prisma.lesson.create({ data: { sectionId: cs.id, title: `b${i}`, slug: `${tag}-${s}-${i}`, isPublished: !b.an, lessonType: b.loai ?? 'VIDEO', content: 'x'.repeat(5000), details: { create: { videoUrlVi: b.vi ?? null, videoViSeconds: b.giay ?? null, videoUrlYt: b.yt ?? null } } } });
  };
  await khoa('ky5', { loTrinhKy: 5, loTrinhThuTu: 1, level: 'BEGINNER' }, [{ vi: 'https://r2/a.mp4', giay: 4000 }, { vi: 'https://r2/b.mp4' }, { yt: 'https://youtu.be/x' }, { loai: 'TOOLKIT', vi: 'https://r2/t.mp4', giay: 900 }, { an: true, vi: 'https://r2/c.mp4', giay: 9999 }, {}]);
  await khoa('tra-phi', { loTrinhKy: 7, accessType: 'PAID', isFree: false, price: 299000, discountPrice: 199000 }, [{}]); await khoa('mon', { semesterId: sem, courseCode: 'XYZ101' }, [{}, {}]);
  const ds = await docSoLieu(); const cua = (s: string) => ds.find((x) => x.slug === `${tag}-${s}`)!; const a = cua('ky5');
  assert.deepEqual([a.ky, a.soBai, a.soChuong, a.giay, a.thieuDo, a.soBaiVideo, a.kieu, a.dangSoan], [5, 4, 2, 4000, true, 3, 'FREE', false]); assert.deepEqual([cua('mon').hocKy, cua('mon').ma, cua('mon').ky], ['Học kỳ 5', 'XYZ101', null]); assert.deepEqual([cua('tra-phi').kieu, cua('tra-phi').gia, cua('tra-phi').giaGiam], ['PAID', 299000, 199000]);
  const d = ((await (await fetch(`${goc}/chuong-trinh`)).json()) as any).data; const the = [...d.nam.flatMap((n: any) => n.ky).flatMap((k: any) => k.mon.map((m: any) => ({ ...m, kySo: k.so }))), ...d.chuaXep.map((m: any) => ({ ...m, kySo: null }))];
  const nn = (s: string) => s.replace(/\u00a0/g, ' ');
  for (const m of the) { const x = ds.find((y) => y.slug === m.slug)!; assert.ok(x, m.slug); assert.deepEqual([x.ky, x.soBai, x.giay, x.thieuDo, x.kieu, x.gia, x.dangSoan], [m.kySo, m.totalLessons, m.totalDurationSeconds, !!m.thoiLuongThieu, m.accessType, m.price, m.dangSoan], m.slug); for (const en of [false, true]) assert.equal(chuGio({ ...x, thieuDo: false }, en), nn(dinhGio(m.totalDurationSeconds, en ? 'en' : 'vi')), `giờ của ${m.slug}`); }
  const g = tongSoLieu(ds); assert.deepEqual([g.khoa, g.bai, g.gio], [d.tong.khoa, d.tong.bai, d.tong.gio]);
  const l = ((await (await fetch(`${goc}/?size=500`)).json()) as any).data; for (const m of l) assert.equal(ds.find((y) => y.slug === m.slug)!.soChuong, m.sectionCount, m.slug);
});
