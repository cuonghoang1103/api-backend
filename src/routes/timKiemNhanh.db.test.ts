/**
 * GET /tim-kiem/nhanh (ô ⌘K) + số đề có máy chấm — CSDL thật, chỉ chạy cục bộ:
 *   WORK_DB_TEST=1 npx tsx --test src/routes/timKiemNhanh.db.test.ts
 * Ca gọi qua HTTP cần thêm Redis (bộ đếm rate-limit) ⇒ chỉ chạy khi đặt CO_REDIS=1.
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { tachTu, timBaiHoc, timNhanh } from '../services/timKiemNhanh.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `tkn${randomBytes(3).toString('hex')}`;

it('tachTu: bỏ dấu (kể cả Unicode tổ hợp), bỏ ký tự LIKE, dưới 2 ký tự thì rỗng', () => {
  assert.deepEqual(tachTu('  Cơ  sở Dữ liệu '), ['co', 'so', 'du', 'lieu']);
  assert.deepEqual(tachTu('Đồ án'.normalize('NFD')), ['do', 'an']);
  assert.deepEqual(tachTu('%'), []);
  assert.deepEqual(tachTu('a'), []);
  assert.deepEqual(tachTu('100%_x'), ['100', 'x']);
});

describe('tìm nhanh', { skip: !RUN }, () => {
  let kyId = 0;
  let groupId = 0;
  const tim = timNhanh;
  const slugs = (ds: { slug: string }[]) => ds.map((x) => x.slug.replace(`${tag}-`, ''));

  before(async () => {
    const cong = { status: 'PUBLISHED', isPublished: true };
    const ky = await prisma.semester.create({ data: { name: tag, code: tag, ordinal: 100_000 + Math.floor(Math.random() * 1e9), isActive: true } });
    kyId = ky.id;
    await prisma.course.createMany({ data: [
      { ...cong, slug: `${tag}-phu`, title: 'Kubernetes', shortDescription: `học ${tag} container` },
      { ...cong, slug: `${tag}-ten`, title: `${tag} Containers|||${tag} Cơ sở dữ liệu` },
      { ...cong, slug: `${tag}-nhap`, title: `${tag} nháp`, isPublished: false, status: 'DRAFT' },
      { ...cong, slug: `${tag}-rieng`, title: `${tag} riêng`, status: 'ADMIN_ONLY' },
      { ...cong, slug: `${tag}-sap`, title: `${tag} sắp`, status: 'COMING_SOON' },
      { ...cong, slug: `${tag}-mon`, title: `${tag} môn`, courseCode: 'ABC123', semesterId: ky.id },
    ] });
    await prisma.roadmap.createMany({ data: [
      { slug: `${tag}-lt`, title: `${tag} DevOps`, status: 'PUBLISHED' },
      { slug: `${tag}-ltn`, title: `${tag} nháp`, status: 'DRAFT' },
    ] });
    await prisma.techTrendArticle.createMany({ data: [
      { slug: `${tag}-bv`, title: `An intro to ${tag}`, summary: 's', body: [], category: 'DeepDive', status: 'PUBLISHED' },
      { slug: `${tag}-bvn`, title: `${tag} nháp`, summary: 's', body: [], category: 'DeepDive', status: 'DRAFT' },
    ] });
  });

  after(async () => {
    const w = { where: { slug: { startsWith: tag } } };
    await prisma.codeTrack.deleteMany(w).catch(() => {});
    if (groupId) await prisma.codeGroup.delete({ where: { id: groupId } }).catch(() => {});
    await prisma.course.deleteMany(w).catch(() => {});
    await prisma.roadmap.deleteMany(w).catch(() => {});
    await prisma.techTrendArticle.deleteMany(w).catch(() => {});
    if (kyId) await prisma.semester.delete({ where: { id: kyId } }).catch(() => {});
    await prisma.$disconnect();
  });

  it('đủ bốn loại, khớp tên đứng trước khớp mô tả, không lộ nháp / riêng admin / sắp ra mắt', async () => {
    const d = await tim(tag);
    assert.deepEqual(slugs(d.khoaHoc), ['ten', 'phu']);
    assert.deepEqual(slugs(d.monAcademy), ['mon']);
    assert.deepEqual(slugs(d.loTrinh), ['lt']);
    assert.deepEqual(slugs(d.baiViet), ['bv']);
    assert.deepEqual(Object.keys(d.khoaHoc[0]!).sort(), ['slug', 'title']);
  });

  it('không dấu, đảo thứ tự từ; mọi từ phải có mặt', async () => {
    assert.deepEqual(slugs((await tim(`du lieu ${tag} co so`)).khoaHoc), ['ten']);
    assert.deepEqual((await tim(`${tag} khongcotu`)).khoaHoc, []);
  });

  it('KH-07 timBaiHoc: ra bài theo tên và mô tả của khoá công khai; bài nháp, khoá nháp, riêng admin, sắp ra mắt, môn Academy không ra', async () => {
    const khoa = await prisma.course.findMany({ where: { slug: { startsWith: tag } }, select: { id: true, slug: true } });
    for (const k of khoa) {
      await prisma.courseSection.create({ data: { courseId: k.id, title: 'C1', lessons: { create: [
        { title: `Thông điệp nhân|||${tag} dmesg`, slug: `${k.slug}-b1`, isPublished: true, content: `${tag}-bi-mat` },
        { title: 'Bài khác', description: `đọc ${tag} DMESG`, slug: `${k.slug}-b2`, isPublished: true },
        { title: `${tag} dmesg nháp`, slug: `${k.slug}-b3`, isPublished: false },
      ] } } });
    }
    const d = await timBaiHoc(`dmesg ${tag}`);
    assert.deepEqual(slugs(d).sort(), ['phu-b1', 'phu-b2', 'ten-b1', 'ten-b2']);
    assert.deepEqual(slugs(d).slice(0, 2).sort(), ['phu-b1', 'ten-b1'], 'khớp tên đứng trước khớp mô tả');
    assert.deepEqual(Object.keys(d[0]!).sort(), ['khoaSlug', 'khoaTen', 'slug', 'title'], 'không trả thân bài hay link video');
    assert.deepEqual(await timBaiHoc(`${tag}-bi-mat`), [], 'không tìm trong thân bài');
  });

  it('kỳ Academy tắt ⇒ môn không ra; ký tự lạ không làm hỏng truy vấn', async () => {
    await prisma.semester.update({ where: { id: kyId }, data: { isActive: false } });
    assert.deepEqual((await tim(tag)).monAcademy, []);
    for (const q of ["'; DROP TABLE x --", '%%%', '\\', '', 'a']) await tim(q);
  });

  it('GET /nhanh qua HTTP', { skip: process.env.CO_REDIS !== '1' }, async () => {
    const { default: routes } = await import('./timKiem.routes.js');
    const app = express();
    app.use('/', routes);
    app.use(errorHandler);
    const server = app.listen(0);
    try {
      const r = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/nhanh?q=${tag}`);
      assert.equal(r.status, 200);
      assert.match(r.headers.get('cache-control') ?? '', /max-age/);
      assert.ok(r.headers.get('ratelimit-limit'));
      assert.deepEqual(slugs((await r.json() as any).data.loTrinh), ['lt']);
    } finally {
      server.close();
      await (await import('../config/redis.js')).closeRedis();
    }
  });

  it('getStats.graded: chỉ đếm đề công khai có loại chấm chạy được', async () => {
    const { getStats } = await import('../services/codeLab.service.js');
    const truoc = await getStats();
    const g = await prisma.codeGroup.create({ data: { name: tag, slug: tag } });
    groupId = g.id;
    const t = await prisma.codeTrack.create({ data: { name: tag, slug: tag, language: 'javascript', status: 'PUBLISHED', groupId: g.id } as never });
    const m = await prisma.codeModule.create({ data: { name: tag, slug: tag, trackId: t.id } as never });
    const loai = ['js', 'sql-pg', 'manual', 'bash', null];
    for (const [i, gradeKind] of loai.entries())
      await prisma.codeExercise.create({ data: { title: `${tag} ${i}`, slug: `${tag}-${i}`, trackId: t.id, moduleId: m.id, language: 'javascript', status: 'PUBLISHED', gradeKind } as never });
    const sau = await getStats();
    assert.equal(sau.exercises - truoc.exercises, loai.length);
    assert.equal(sau.graded - truoc.graded, 2);
  });
});
