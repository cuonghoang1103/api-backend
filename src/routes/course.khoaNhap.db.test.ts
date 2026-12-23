/**
 * Khoá chưa xuất bản: mọi tuyến nhận mã khoá / mã bài trả 404 cho người thường. Ghi danh bị ngưng: mã kích hoạt không mất lượt,
 * không xin được chứng nhận.  Chạy: WORK_DB_TEST=1 npx tsx --test src/routes/course.khoaNhap.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

const BAT = process.env.WORK_DB_TEST === '1';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { errorHandler } = await import('../middleware/errorHandler.js');

const tag = `kn${Date.now().toString(36)}`;
type U = { id: number; token: string };
type Khoa = { id: number; slug: string; bai: number[] };

describe('Khoá nháp và ghi danh bị ngưng (HTTP + CSDL)', { skip: !BAT ? 'đặt WORK_DB_TEST=1' : false }, () => {
  let base = ''; let server: import('node:http').Server; let so = 0; const khoaIds: number[] = []; const nguoiIds: number[] = [];
  let thuong: U; let admin: U; let thay: U;
  const nguoi = async (roles: string[] = []): Promise<U> => {
    const u = await prisma.user.create({ data: { username: `${tag}_${++so}`, email: `${tag}_${so}@example.invalid`, birthYear: 2000 } }); nguoiIds.push(u.id);
    for (const name of roles) {
      const r = await prisma.role.upsert({ where: { name }, create: { name }, update: {} }); await prisma.userRole.create({ data: { userId: u.id, roleId: r.id } });
    }
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles, roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const taoKhoa = async (d: Record<string, unknown> = {}): Promise<Khoa> => {
    const slug = `${tag}-${++so}`; const accessType = (d.accessType as string) ?? 'FREE';
    const c = await prisma.course.create({
      data: { slug, title: slug, status: 'PUBLISHED', isPublished: true, accessType, isFree: accessType === 'FREE', price: accessType === 'FREE' ? 0 : 100000,
        sections: { create: [{ title: 'C1', lessons: { create: [1, 2, 3].map((i) => ({ title: `b${i}`, slug: `${slug}-b${i}`, sortOrder: i, isPublished: true })) } }] }, ...d } as any,
      include: { sections: { include: { lessons: { orderBy: { sortOrder: 'asc' } } } } },
    }) as any;
    khoaIds.push(c.id); return { id: c.id, slug, bai: c.sections[0].lessons.map((l: any) => l.id) };
  };
  const goi = async (u: U | null, method: string, p: string, body?: unknown) => {
    const r = await fetch(`${base}/api/v1${p}`, { method, headers: { 'Content-Type': 'application/json', ...(u ? { Authorization: `Bearer ${u.token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as any };
  };
  const ghiDanh = (u: U, k: Khoa, d: Record<string, unknown> = {}) => prisma.enrollment.create({ data: { userId: u.id, courseId: k.id, source: 'CODE', ...d } });
  const taoMa = (k: Khoa, code: string) => prisma.courseCode.create({ data: { courseId: k.id, code, maxUses: 3 } });
  const luot = async (k: Khoa) => (await prisma.courseCode.findFirstOrThrow({ where: { courseId: k.id } })).usedCount;

  before(async () => {
    const app = express(); app.use(express.json());
    app.use('/api/v1/courses', (await import('./course.routes.js')).default); app.use('/api/v1/academy', (await import('./academy.routes.js')).default);
    app.use('/api/v1/payments', (await import('./payment.routes.js')).default); app.use('/api/v1/certificates', (await import('./certificate.routes.js')).default); app.use(errorHandler);
    server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    thuong = await nguoi(); admin = await nguoi(['ROLE_ADMIN']); thay = await nguoi();
  });
  after(async () => {
    await prisma.certificate.deleteMany({ where: { courseId: { in: khoaIds } } }); await prisma.courseOrder.deleteMany({ where: { courseId: { in: khoaIds } } });
    await prisma.course.deleteMany({ where: { id: { in: khoaIds } } }); await prisma.user.deleteMany({ where: { id: { in: nguoiIds } } });
    server?.closeAllConnections(); server?.close(); await prisma.$disconnect();
  });

  for (const [ten, d] of [['nháp', { status: 'DRAFT', isPublished: false }], ['riêng admin', { status: 'ADMIN_ONLY', isPublished: false }], ['riêng admin lỡ bật xuất bản', { status: 'ADMIN_ONLY', isPublished: true }]] as const) {
    it(`ghi danh khoá miễn phí ${ten}: người thường 404 và không có dòng ghi danh; admin, giảng viên của khoá thì được`, async () => {
      const k = await taoKhoa({ ...d, instructorId: thay.id });
      assert.equal((await goi(thuong, 'POST', `/courses/${k.id}/enroll`)).status, 404);
      assert.equal(await prisma.enrollment.count({ where: { courseId: k.id } }), 0);
      assert.equal((await goi(thuong, 'GET', `/courses/${k.id}/lessons/${k.bai[2]}`)).status, 404);
      assert.equal((await goi(admin, 'POST', `/courses/${k.id}/enroll`)).status, 201); assert.equal((await goi(thay, 'POST', `/courses/${k.id}/enroll`)).status, 201);
    });
  }
  it('khoá nháp: mã kích hoạt, mua, tiến độ, mục lục, tài liệu ⇒ 404 cho người thường; mã không mất lượt', async () => {
    const k = await taoKhoa({ status: 'DRAFT', isPublished: false, accessType: 'PAID' }); await taoMa(k, 'ABCD12');
    for (const [m, p, b] of [
      ['POST', '/academy/activate-code', { courseId: k.id, code: 'ABCD12' }], ['POST', '/payments/course', { courseId: k.id }], ['POST', `/courses/${k.id}/progress`, { lessonId: k.bai[0], isCompleted: true }],
      ['GET', `/courses/${k.id}/curriculum`, undefined], ['GET', `/courses/${k.id}/documents`, undefined], ['GET', `/courses/${k.id}/reviews`, undefined], ['POST', '/courses/reviews', { courseId: k.id, rating: 5 }],
      ['GET', `/courses/${k.slug}`, undefined],
    ] as const) assert.equal((await goi(thuong, m, p, b)).status, 404, p);
    assert.equal(await luot(k), 0); assert.equal(await prisma.courseOrder.count({ where: { courseId: k.id } }), 0); assert.equal(await prisma.enrollment.count({ where: { courseId: k.id } }), 0);
  });
  it('gỡ khoá sau khi đã tạo đơn ⇒ không tạo link thanh toán nữa', async () => {
    const k = await taoKhoa({ accessType: 'PAID' });
    const don = await prisma.courseOrder.create({ data: { userId: thuong.id, courseId: k.id, orderCode: `${tag}DON`, amount: 100000, status: 'PENDING' } as any });
    await prisma.course.update({ where: { id: k.id }, data: { status: 'DRAFT', isPublished: false } });
    assert.equal((await goi(thuong, 'POST', '/payments/create-qr', { orderId: don.id, orderType: 'COURSE' })).status, 404);
  });
  it('đánh giá: khoá đã xuất bản xem và viết như cũ; khoá nháp thì người từng ghi danh cũng không viết được; "Sắp ra mắt" xem được', async () => {
    const k = await taoKhoa(); const u = await nguoi(); await ghiDanh(u, k, { source: 'FREE' });
    assert.equal((await goi(u, 'POST', '/courses/reviews', { courseId: k.id, rating: 5, content: 'hay' })).status, 201); assert.equal((await goi(null, 'GET', `/courses/${k.id}/reviews`)).body.data.length, 1);
    await prisma.course.update({ where: { id: k.id }, data: { status: 'DRAFT', isPublished: false } });
    assert.equal((await goi(u, 'POST', '/courses/reviews', { courseId: k.id, rating: 1 })).status, 404); assert.equal((await goi(null, 'GET', `/courses/${k.id}/reviews`)).status, 404);
    assert.equal((await goi(admin, 'GET', `/courses/${k.id}/reviews`)).status, 200);
    const sap = await taoKhoa({ status: 'COMING_SOON', isPublished: false }); assert.equal((await goi(null, 'GET', `/courses/${sap.id}/reviews`)).status, 200);
  });
  it('nộp bài tập: cùng cửa quyền với bài học', async () => {
    const nop = (u: U, id: number) => goi(u, 'POST', '/courses/assignments/submit', { assignmentId: id, submissionUrl: 'https://example.com/bai' });
    const de = (k: Khoa, d = {}) => prisma.assignment.create({ data: { lessonId: k.bai[2]!, title: 'BT', ...d } });
    const mo = await de(await taoKhoa()); const nhap = await de(await taoKhoa({ status: 'DRAFT', isPublished: false })); const kMa = await taoKhoa({ accessType: 'CODE' }); const ma = await de(kMa); const an = await de(await taoKhoa(), { isPublished: false });
    assert.equal((await nop(thuong, mo.id)).status, 200); assert.equal((await nop(thuong, nhap.id)).status, 404); assert.equal((await nop(thuong, ma.id)).status, 402);
    assert.equal((await nop(thuong, an.id)).status, 404); assert.equal((await nop(thuong, 2_000_000_000)).status, 404);
    await ghiDanh(thuong, kMa); assert.equal((await nop(thuong, ma.id)).status, 200);
    assert.equal(await prisma.assignmentSubmission.count({ where: { userId: thuong.id } }), 2);
  });
  it('lưu đoạn bôi đen: chỉ từ bài mình đọc được', async () => {
    const { luuDoanBaiHoc } = await import('../services/ghiNhanh.service.js'); const u = await nguoi();
    const luu = (k: Khoa) => luuDoanBaiHoc(u.id, { courseSlug: k.slug, lessonId: k.bai[2], text: 'x' });
    await assert.rejects(luu(await taoKhoa({ status: 'DRAFT', isPublished: false })), (e: any) => e.statusCode === 404); await assert.rejects(luu(await taoKhoa({ accessType: 'CODE' })), (e: any) => e.statusCode === 402);
    assert.ok((await luu(await taoKhoa())).noteId);
  });

  for (const [ten, d] of [['bị ngưng', { status: 'SUSPENDED' }], ['quá ngày', { expiresAt: new Date(Date.now() - 86_400_000) }]] as const) for (const source of ['PAID', 'CODE']) {
    it(`nhập mã khi ghi danh ${source} ${ten} ⇒ 403 nói rõ, mã không mất lượt, ghi danh giữ nguyên`, async () => {
      const u = await nguoi(); const k = await taoKhoa({ accessType: 'CODE' }); await taoMa(k, 'ABCD12'); const truoc = await ghiDanh(u, k, { source, ...d });
      const r = await goi(u, 'POST', '/academy/activate-code', { courseId: k.id, code: 'ABCD12' });
      assert.equal(r.status, 403); assert.equal(r.body.code, 'ENROLLMENT_INACTIVE'); assert.match(r.body.message, /chưa bị dùng/);
      assert.equal(await luot(k), 0); assert.deepEqual(await prisma.enrollment.findUnique({ where: { id: truoc.id } }), truoc);
    });
  }
  it('nhập mã bình thường vẫn chạy: chưa ghi danh, hoặc ghi danh miễn phí còn hiệu lực ⇒ trừ đúng một lượt', async () => {
    const k = await taoKhoa({ accessType: 'CODE' }); await taoMa(k, 'ABCD12'); const a = await nguoi(); const b = await nguoi(); await ghiDanh(b, k, { source: 'FREE' });
    for (const u of [a, b]) { assert.equal((await goi(u, 'POST', '/academy/activate-code', { courseId: k.id, code: 'ABCD12' })).status, 200); assert.equal((await goi(u, 'GET', `/courses/${k.id}/lessons/${k.bai[2]}`)).status, 200); }
    assert.equal(await luot(k), 2);
    assert.equal((await goi(a, 'POST', '/academy/activate-code', { courseId: k.id, code: 'ABCD12' })).status, 200); assert.equal(await luot(k), 2, 'bấm lại không trừ thêm');
  });
  it('ghi danh bị ngưng: không xin được chứng nhận ở mọi đường; mở lại thì được; tờ đã cấp giữ nguyên khi bị ngưng sau đó', async () => {
    const u = await nguoi(); const k = await taoKhoa(); const e = await ghiDanh(u, k, { source: 'FREE', status: 'SUSPENDED' });
    for (const l of k.bai) { const r = await goi(u, 'POST', `/courses/${k.id}/progress`, { lessonId: l, isCompleted: true }); assert.equal(r.status, 200); assert.equal(r.body.data.certificateNumber, undefined); }
    const x = await goi(u, 'POST', `/certificates/xin-cap/${k.id}`); assert.equal(x.status, 403); assert.equal(x.body.code, 'ENROLLMENT_INACTIVE');
    assert.equal((await goi(u, 'GET', `/certificates/course/${k.id}`)).status, 404); assert.equal((await goi(u, 'GET', '/certificates/tong-quan')).body.data.dangIn.length, 0);
    assert.equal(await prisma.certificate.count({ where: { courseId: k.id } }), 0);
    await prisma.enrollment.update({ where: { id: e.id }, data: { status: 'ACTIVE' } }); assert.equal((await goi(u, 'GET', '/certificates/tong-quan')).body.data.dangIn.length, 1);
    const ma = (await goi(u, 'POST', `/certificates/xin-cap/${k.id}`)).body.data.certificateNumber; assert.match(ma, /^CT-/);
    await prisma.enrollment.update({ where: { id: e.id }, data: { status: 'SUSPENDED' } }); assert.equal((await goi(u, 'POST', `/certificates/xin-cap/${k.id}`)).body.data.certificateNumber, ma);
  });
});
