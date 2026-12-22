/**
 * Trang Chứng nhận qua HTTP thật + Postgres. Không có CSDL ⇒ tự bỏ qua.
 *   DATABASE_URL=… npx tsx --test src/routes/certificate.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { errorHandler } = await import('../middleware/errorHandler.js');

const RUN = await (async () => {
  if (!process.env.DATABASE_URL || !['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL).hostname)) return false;
  try { await Promise.race([prisma.$queryRaw`SELECT 1 FROM "certificates" LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
})();
const tag = `cn${Date.now().toString(36)}`;
type U = { id: number; token: string };

describe('chứng nhận (HTTP + CSDL)', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = ''; let server: import('node:http').Server; const ids: number[] = []; const khoa: number[] = [];
  let A: U; let B: U; let ghiDanhA = 0;
  const maA = `CUONGTHAI-2026-${tag.toUpperCase()}A`; const maB = `CUONGTHAI-2026-${tag.toUpperCase()}B`;
  const nguoi = async (ten: string, d: Record<string, unknown> = {}): Promise<U> => {
    const u = await prisma.user.create({ data: { username: `${tag}_${ten}`, email: `${tag}_${ten}@example.invalid`, birthYear: 2003, ...d } }); ids.push(u.id);
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const goi = async (u: U | null, p: string, init: RequestInit = {}) => {
    const r = await fetch(`${base}/api/v1${p}`, { ...init, headers: { ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...(u ? { Authorization: `Bearer ${u.token}` } : {}) } });
    const buf = Buffer.from(await r.arrayBuffer()); let j: any = null; try { j = JSON.parse(buf.toString()); } catch { /* tệp */ }
    return { status: r.status, h: r.headers, buf, chu: buf.toString('utf8'), j, data: j?.data };
  };

  before(async () => {
    const { default: certificateRoutes } = await import('./certificate.routes.js'); const { default: courseRoutes } = await import('./course.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/certificates', certificateRoutes); app.use('/api/v1/courses', courseRoutes); app.use(errorHandler);
    server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    A = await nguoi('a', { fullName: 'Trần Thị Bưởi' }); B = await nguoi('b');
    const c = await prisma.course.create({ data: { title: `Git ${tag}|||Git tiếng Việt ${tag}`, slug: `${tag}-git`, isPublished: true, isFree: true, accessType: 'FREE' } }); khoa.push(c.id);
    for (const [u, ma] of [[A, maA], [B, maB]] as const) {
      const e = await prisma.enrollment.create({ data: { userId: u.id, courseId: c.id } }); if (u === A) ghiDanhA = e.id;
      await prisma.certificate.create({ data: { userId: u.id, courseId: c.id, enrollmentId: e.id, certificateNumber: ma, issuedAt: new Date('2026-08-01T00:00:00Z') } });
    }
  });
  after(async () => {
    await prisma.course.deleteMany({ where: { id: { in: khoa } } }); await prisma.user.deleteMany({ where: { id: { in: ids } } });
    server?.closeAllConnections(); server?.close(); await prisma.$disconnect();
  });

  it('người lạ tra mã cũ: thấy tên, khoá, ngày; không thấy email, tên đăng nhập, năm sinh, id người dùng', async () => {
    const r = await goi(null, `/certificates/verify/${maA.toLowerCase()}`);
    assert.equal(r.status, 200); assert.equal(r.data.userName, 'Trần Thị Bưởi'); assert.equal(r.data.certificateNumber, maA); assert.equal(r.data.loai, 'HOAN_THANH');
    assert.doesNotMatch(r.chu, new RegExp(`${tag}_a|example\\.invalid|2003|userId|email|username`));
    const b = await goi(null, `/certificates/verify/${maB}`); // người chưa khai tên thật
    assert.equal(b.status, 200); assert.equal(b.data.userName, ''); assert.doesNotMatch(b.chu, new RegExp(`${tag}_b`));
  });
  it('mã theo số ghi danh: chỉ chủ xem được', async () => {
    assert.equal((await goi(null, `/certificates/enrollment/${ghiDanhA}`)).status, 401);
    assert.equal((await goi(B, `/certificates/enrollment/${ghiDanhA}`)).status, 404);
    assert.equal((await goi(A, `/certificates/enrollment/${ghiDanhA}`)).status, 200);
  });
  it('id rác ⇒ 400, không phải 500', async () => {
    for (const p of ['/certificates/enrollment/abc', '/certificates/enrollment/99999999999', '/certificates/course/NaN']) assert.equal((await goi(A, p)).status, 400, p);
    assert.equal((await goi(A, '/certificates/0/redeem', { method: 'POST' })).status, 400);
  });
  it('cả lớp chung một IP cùng mở một tờ: không ai bị chặn', async () => {
    const r = await Promise.all(Array.from({ length: 80 }, () => goi(null, `/certificates/verify/${maA}`)));
    assert.deepEqual([...new Set(r.map((x) => x.status))], [200]);
  });
  it('ảnh và PDF: đúng loại, đúng cỡ; tên tệp lạ hay mã lạ ⇒ 404', async () => {
    const { default: sharp } = await import('sharp');
    const cs = await goi(null, `/certificates/tep/${maA}/chia-se.png?nn=en`); assert.equal(cs.h.get('content-type'), 'image/png'); const m = await sharp(cs.buf).metadata(); assert.deepEqual([m.width, m.height], [1200, 630]);
    const pdf = await goi(null, `/certificates/tep/${maA}/to.pdf?tai=1`); assert.equal(pdf.buf.subarray(0, 5).toString(), '%PDF-'); assert.match(pdf.h.get('content-disposition')!, new RegExp(maA));
    for (const p of [`${maA}/constructor`, `${maA}/..%2f..%2fx`, 'CUONGTHAI-2026-KHONGCO/to.pdf']) assert.equal((await goi(null, `/certificates/tep/${p}`)).status, 404, p);
  });
  it('dò mã: 30 lần sai thì chặn, kể cả mã đúng lẫn trong đó', async () => {
    let bi = 0; for (let i = 0; i < 40; i++) if ((await goi(null, `/certificates/verify/CT-2026-SAI${100 + i}`)).status === 429) bi++;
    assert.ok(bi >= 8, `chặn ${bi}`); assert.equal((await goi(null, `/certificates/verify/${maA}`)).status, 429);
  });
});
