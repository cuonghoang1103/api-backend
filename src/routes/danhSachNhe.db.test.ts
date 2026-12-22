/**
 * Danh sách khoá / dự án chỉ trả thứ client cần (22/12/2026) — CSDL thật, chỉ chạy cục bộ:
 *   WORK_DB_TEST=1 npx tsx --test src/routes/danhSachNhe.db.test.ts
 *
 * Hai ràng buộc ngược chiều nhau, đều phải giữ:
 *   - danh sách KHOÁ không được kéo nội dung bài (từng là 49 MB cho 12 khoá);
 *   - danh sách DỰ ÁN mặc định VẪN phải kèm thân bài: app iOS/desktop đã phát hành dựng trang chi tiết từ nó.
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `dsn-${randomBytes(3).toString('hex')}`;

describe('Danh sách khoá + dự án: nhẹ mà không hỏng app đã phát hành', { skip: !RUN }, () => {
  let base = '';
  let server: import('node:http').Server;
  let token = '';
  let userId = 0;

  const get = async (p: string, auth = false) => {
    const res = await fetch(`${base}${p}`, { headers: auth ? { Authorization: `Bearer ${token}` } : {} });
    const chu = await res.text();
    return { status: res.status, chu, body: JSON.parse(chu) as any, cache: res.headers.get('cache-control') };
  };
  const khoa = async (q: string, auth = false) => get(`/api/v1/courses?keyword=${tag}&size=50${q}`, auth);

  before(async () => {
    const { default: courseRoutes } = await import('./course.routes.js');
    const { default: projectRoutes } = await import('./project.routes.js');
    const app = express();
    app.use('/api/v1/courses', courseRoutes);
    app.use('/api/v1/projects', projectRoutes);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    const u = await prisma.user.create({ data: { username: tag.replace(/-/g, '_'), email: `${tag}@example.com`, password: 'x' } });
    userId = u.id;
    token = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: 0 }, config.jwtSecret);

    const chung = { shortDescription: 'Tóm tắt', status: 'PUBLISHED', isPublished: true };
    await prisma.course.create({
      data: {
        ...chung, slug: `${tag}-mienphi`, title: `Free ${tag}`, accessType: 'FREE', isFree: true, price: 0, avgRating: 4.5,
        totalLessons: 2, totalDurationSeconds: 120,
        sections: { create: [{ title: 'C1', lessons: { create: [
          // Có video ⇒ "có nội dung thật" ⇒ là bài học thử (services/course/hocThu.ts), khách đọc được.
          { title: 'B1', isPublished: true, isFreePreview: true, content: 'NOI-DUNG-BAI', videoUrl: 'https://youtu.be/abc' },
          { title: 'B2', isPublished: true, content: 'NOI-DUNG-BAI' },
        ] } }] },
      },
    });
    await prisma.course.create({ data: { ...chung, slug: `${tag}-tra`, title: `Paid ${tag}`, accessType: 'PAID', isFree: false, price: 99000 } });
    // Lỡ bật isPublished trên khoá riêng admin: vẫn không được lộ ra danh sách.
    await prisma.course.create({ data: { ...chung, slug: `${tag}-rieng`, title: `Private ${tag}`, status: 'ADMIN_ONLY' } });

    await prisma.project.create({
      data: {
        slug: `${tag}-da`, title: `Project ${tag}`, techStack: 'Node, React', isFeatured: true, pinOrder: -1,
        bodyMdx: 'NGUON-MDX', bodyHtml: '<p>THAN-BAI</p>', content: 'COT-CU', schemaCode: 'SO-DO',
        milestones: { create: [{ phase: 'P1', title: 'Mốc 1', order: 0 }] },
        listItems: { create: [{ kind: 'CORE_KNOWLEDGE', content: 'Kiến thức', order: 0 }] },
      },
    });
  });

  after(async () => {
    server?.close();
    await prisma.course.deleteMany({ where: { slug: { startsWith: tag } } }).catch(() => {});
    await prisma.project.deleteMany({ where: { slug: { startsWith: tag } } }).catch(() => {});
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    await prisma.$disconnect();
  });

  for (const q of ['', '&gon=1']) {
    it(`GET /courses${q ? '?gon=1' : ' (mặc định)'}: không nội dung bài, đủ trường app cũ khai bắt buộc, đúng kiểu`, async () => {
      const r = await khoa(q);
      assert.equal(r.status, 200);
      assert.equal(r.body.pagination.total, 2, 'khoá ADMIN_ONLY không được đếm');
      assert.ok(!r.chu.includes('NOI-DUNG-BAI') && !r.chu.includes('"sections"') && !r.chu.includes('_count'));
      const c = r.body.data.find((x: any) => x.slug === `${tag}-mienphi`);
      // `struct Course` (iOS) / `data class Course` (Android): thiếu hoặc sai kiểu ⇒ màn trắng.
      for (const [k, kieu] of Object.entries({ id: 'number', title: 'string', slug: 'string', price: 'number', isFree: 'boolean', level: 'string', totalStudents: 'number', avgRating: 'number', totalLessons: 'number', totalDurationSeconds: 'number', isEnrolled: 'boolean', sectionCount: 'number' }))
        assert.equal(typeof c[k], kieu, k);
      assert.equal(c.avgRating, 4.5);
      assert.equal(c.sectionCount, 1);
      assert.ok('categoryId' in c && 'updatedAt' in c, 'trang chi tiết web lọc "khoá liên quan" theo categoryId');
    });
  }

  it('isEnrolled: mặc định = được vào học (luật cũ), gon=1 = có dòng ghi danh; phản hồi riêng không cho cache chung', async () => {
    const co = (r: any, s: string) => r.body.data.find((x: any) => x.slug === `${tag}-${s}`).isEnrolled;
    const khach = await khoa('');
    assert.deepEqual([co(khach, 'mienphi'), co(khach, 'tra')], [false, false]);
    const cu = await khoa('', true);
    assert.deepEqual([co(cu, 'mienphi'), co(cu, 'tra')], [true, false]);
    assert.match(cu.cache ?? '', /no-store/);
    const gon = await khoa('&gon=1', true);
    assert.deepEqual([co(gon, 'mienphi'), co(gon, 'tra')], [false, false]);
  });

  it('?limit= có hiệu lực như size=; có cả hai thì size thắng; số lạ thì về 12 (WEB-42)', async () => {
    const dem = async (q: string) => { const r = await get(`/api/v1/courses?keyword=${tag}${q}`); assert.equal(r.status, 200, q); return [r.body.data.length, r.body.pagination.limit, r.body.pagination.totalPages]; };
    assert.deepEqual(await dem('&limit=1'), [1, 1, 2]);
    assert.deepEqual(await dem('&size=1'), [1, 1, 2]);
    assert.deepEqual(await dem('&size=2&limit=1'), [2, 2, 1]);
    for (const q of ['', '&limit=abc', '&limit=-3', '&limit=0&page=0']) assert.deepEqual(await dem(q), [2, 12, 1]);
  });

  it('trang chi tiết khoá không đổi: vẫn có chương, bài và nội dung bài học thử', async () => {
    const r = await get(`/api/v1/courses/${tag}-mienphi`);
    assert.equal(r.body.data.sections[0].lessons.length, 2);
    assert.equal(r.body.data.sections[0].lessons[0].content, 'NOI-DUNG-BAI');
  });

  const nang = ['bodyHtml', 'schemaCode', 'milestones', 'features', 'resources', 'listItems'];
  it('dự án ?gon=1 và /featured: chỉ trường thẻ', async () => {
    for (const p of [`/api/v1/projects?keyword=${tag}&gon=1`, '/api/v1/projects/featured?size=50']) {
      const d = (await get(p)).body.data.find((x: any) => x.slug === `${tag}-da`);
      assert.ok(d, p);
      for (const k of [...nang, 'content', 'bodyMdx']) assert.ok(!(k in d), `${p} còn "${k}"`);
      assert.deepEqual(d.technologies, ['Node', 'React']);
      assert.equal(d.featured, true);
      assert.deepEqual(d.images, []);
    }
  });

  it('dự án mặc định: GIỮ thân bài cho app đã phát hành, bỏ cột không ai đọc', async () => {
    const d = (await get(`/api/v1/projects?keyword=${tag}`)).body.data[0];
    for (const k of nang) assert.ok(k in d, `thiếu "${k}" ⇒ trang chi tiết trong app iOS/desktop trắng`);
    assert.equal(d.milestones[0].title, 'Mốc 1');
    for (const k of ['content', 'skills', 'bodyMdx', 'bodyMdxEn']) assert.ok(!(k in d), k);
  });

  it('dự án /:slug vẫn đủ', async () => {
    const d = (await get(`/api/v1/projects/${tag}-da`)).body.data;
    for (const k of [...nang, 'skills']) assert.ok(k in d, k);
  });
});
