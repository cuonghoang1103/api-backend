/**
 * POST /courses/:id/progress không được đổi quyền: ghi danh bị ngưng / hết hạn không sống lại, bài khoá khác không ghi được.
 * Chạy: WORK_DB_TEST=1 npx tsx --test src/routes/course.tienDoQuyen.db.test.ts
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

const tag = `tdq${Date.now().toString(36)}`;
const NGAY = 86_400_000;
type Khoa = { id: number; bai: number[] };

describe('Lưu tiến độ không đổi quyền học', { skip: !BAT ? 'đặt WORK_DB_TEST=1' : false }, () => {
  let base = ''; let server: import('node:http').Server; let so = 0; const khoaIds: number[] = []; const nguoiIds: number[] = [];
  const nguoi = async (d: Record<string, unknown> = {}) => {
    const u = await prisma.user.create({ data: { username: `${tag}_${++so}`, email: `${tag}_${so}@example.invalid`, ...d } }); nguoiIds.push(u.id);
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const taoKhoa = async (accessType: 'FREE' | 'CODE' | 'PAID'): Promise<Khoa> => {
    const c = await prisma.course.create({
      data: { slug: `${tag}-${++so}`, title: `${tag} ${so}`, status: 'PUBLISHED', isPublished: true, accessType, isFree: accessType === 'FREE', price: accessType === 'FREE' ? 0 : 100000,
        sections: { create: [{ title: 'C1', lessons: { create: [1, 2].map((i) => ({ title: `b${i}`, slug: `${tag}-${so}-b${i}`, sortOrder: i, isPublished: true })) } }] } },
      include: { sections: { include: { lessons: { orderBy: { sortOrder: 'asc' } } } } },
    });
    khoaIds.push(c.id); return { id: c.id, bai: c.sections[0]!.lessons.map((l) => l.id) };
  };
  const ghiDanh = (userId: number, courseId: number, d: Record<string, unknown> = {}) => prisma.enrollment.create({ data: { userId, courseId, source: 'CODE', ...d } });
  const dong = (userId: number, courseId: number) => prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } }, include: { lessonProgress: true } });
  const gui = async (token: string, khoa: number, body: Record<string, unknown>) => {
    const r = await fetch(`${base}/api/v1/courses/${khoa}/progress`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as any };
  };

  before(async () => {
    const app = express(); app.use(express.json()); app.use('/api/v1/courses', (await import('./course.routes.js')).default); app.use(errorHandler);
    server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  after(async () => {
    await prisma.certificate.deleteMany({ where: { courseId: { in: khoaIds } } });
    await prisma.course.deleteMany({ where: { id: { in: khoaIds } } }); await prisma.user.deleteMany({ where: { id: { in: nguoiIds } } });
    server?.closeAllConnections(); server?.close(); await prisma.$disconnect();
  });

  const HONG: Array<[string, Record<string, unknown>]> = [
    ['bị ngưng', { status: 'SUSPENDED' }], ['EXPIRED', { status: 'EXPIRED' }], ['CANCELLED', { status: 'CANCELLED' }], ['trạng thái lạ', { status: 'REFUNDED' }],
    ['ACTIVE nhưng quá ngày', { status: 'ACTIVE', expiresAt: new Date(Date.now() - NGAY) }], ['COMPLETED nhưng quá ngày', { status: 'COMPLETED', expiresAt: new Date(Date.now() - NGAY) }],
  ];
  for (const [ten, d] of HONG) for (const loai of ['CODE', 'PAID'] as const) {
    it(`khoá ${loai}, ghi danh ${ten} ⇒ 403, không lưu gì, trạng thái và hạn giữ nguyên`, async () => {
      const u = await nguoi(); const k = await taoKhoa(loai); await ghiDanh(u.id, k.id, { source: loai, ...d });
      if (loai === 'PAID') await prisma.courseOrder.create({ data: { userId: u.id, courseId: k.id, orderCode: `${tag}${++so}`, amount: 100000, status: 'PAID' } as any });
      for (const isCompleted of [true, false]) for (const l of k.bai) assert.equal((await gui(u.token, k.id, { lessonId: l, isCompleted })).status, 403);
      const e = await dong(u.id, k.id);
      assert.equal(e!.status, d.status); assert.equal(e!.lessonProgress.length, 0); assert.equal(Number(e!.progressPercent), 0); assert.equal(e!.lastLessonId, null);
      assert.equal(e!.expiresAt?.getTime(), (d.expiresAt as Date | undefined)?.getTime());
    });
  }

  it('khoá miễn phí: lưu được tiến độ, kể cả xong 100 %, nhưng trạng thái cũ giữ nguyên', async () => {
    for (const [ten, d] of HONG) {
      const u = await nguoi(); const k = await taoKhoa('FREE'); await ghiDanh(u.id, k.id, { source: 'FREE', ...d });
      for (const l of k.bai) assert.equal((await gui(u.token, k.id, { lessonId: l, isCompleted: true })).status, 200, ten);
      let e = await dong(u.id, k.id); assert.equal(e!.status, d.status, ten); assert.equal(Number(e!.progressPercent), 100, ten);
      await gui(u.token, k.id, { lessonId: k.bai[0], isCompleted: false }); e = await dong(u.id, k.id); assert.equal(e!.status, d.status, ten); assert.equal(Number(e!.progressPercent), 50, ten);
    }
  });
  it('Pro học khoá cần mã: vẫn lưu được, ghi danh bị ngưng vẫn là bị ngưng', async () => {
    const u = await nguoi({ isPro: true }); const k = await taoKhoa('CODE'); await ghiDanh(u.id, k.id, { status: 'SUSPENDED' });
    for (const l of k.bai) assert.equal((await gui(u.token, k.id, { lessonId: l, isCompleted: true })).status, 200);
    assert.equal((await dong(u.id, k.id))!.status, 'SUSPENDED');
  });
  it('ghi danh còn hiệu lực: ACTIVE ⇄ COMPLETED như cũ; còn hạn thì hạn không đổi', async () => {
    const u = await nguoi(); const k = await taoKhoa('CODE'); const han = new Date(Date.now() + NGAY); await ghiDanh(u.id, k.id, { expiresAt: han });
    for (const l of k.bai) assert.equal((await gui(u.token, k.id, { lessonId: l, isCompleted: true })).status, 200);
    let e = await dong(u.id, k.id); assert.equal(e!.status, 'COMPLETED');
    assert.equal((await gui(u.token, k.id, { lessonId: k.bai[1], isCompleted: false })).status, 200);
    e = await dong(u.id, k.id); assert.equal(e!.status, 'ACTIVE'); assert.equal(e!.expiresAt!.getTime(), han.getTime());
  });
  it('bài của khoá khác, bài không có thật ⇒ 404; mã không phải số ⇒ 400; không tạo dòng tiến độ hay ghi danh nào', async () => {
    const u = await nguoi(); const k = await taoKhoa('FREE'); const khac = await taoKhoa('FREE');
    for (const lessonId of [khac.bai[0], 2_000_000_000]) assert.equal((await gui(u.token, k.id, { lessonId, isCompleted: true })).status, 404);
    for (const lessonId of [undefined, null, 'abc', String(k.bai[0]), 1.5, { gt: 0 }]) assert.equal((await gui(u.token, k.id, { lessonId, isCompleted: true })).status, 400);
    assert.equal(await dong(u.id, k.id), null);
    await ghiDanh(u.id, k.id, { source: 'FREE' }); assert.equal((await gui(u.token, k.id, { lessonId: khac.bai[0], isCompleted: true })).status, 404);
    const e = await dong(u.id, k.id); assert.equal(e!.lessonProgress.length, 0); assert.equal(e!.lastLessonId, null);
  });
  it('chưa ghi danh: khoá cần mã ⇒ 402 và không tạo ghi danh; khoá miễn phí ⇒ tự ghi danh AUTO', async () => {
    const u = await nguoi(); const ma = await taoKhoa('CODE'); const mp = await taoKhoa('FREE');
    assert.equal((await gui(u.token, ma.id, { lessonId: ma.bai[0], isCompleted: true })).status, 402); assert.equal(await dong(u.id, ma.id), null);
    assert.equal((await gui(u.token, mp.id, { lessonId: mp.bai[0], isCompleted: true })).status, 200); assert.equal((await dong(u.id, mp.id))!.source, 'AUTO');
  });
});
