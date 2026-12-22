/**
 * Admin đổi quyền khoá học (/admin/quyen-khoa-hoc) — ma trận chế độ × người xem qua HTTP + CSDL thật (22/12/2026).
 *   WORK_DB_TEST=1 npx tsx --test src/routes/quyenKhoaHoc.db.test.ts
 * ⚠️ Dùng khoá cấu hình chung trong app_settings: chỉ chạy trên CSDL test; cấu hình có sẵn được trả lại sau khi chạy.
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
import { KHOA_CAU_HINH, KHOA_NHAT_KY, xoaDemQuyen } from '../services/course/cheDoQuyen.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `qkh-${randomBytes(3).toString('hex')}`;
type Nguoi = 'khach' | 'moi' | 'cu' | 'pro' | 'admin';

describe('Admin đổi quyền khoá học', { skip: !RUN }, () => {
  let base = ''; let server: import('node:http').Server; let semesterId = 0;
  const token: Partial<Record<Nguoi, string>> = {}; const uid: Partial<Record<Nguoi, number>> = {};
  const id = { c: 0, a: 0 }; const bai: Record<'c' | 'a', number[]> = { c: [], a: [] };
  let luuLai: Array<{ key: string; value: string | null }> = [];

  const goi = async (method: string, p: string, ai: Nguoi = 'khach', body?: unknown) => {
    const r = await fetch(`${base}/api/v1${p}`, { method, headers: { 'Content-Type': 'application/json', ...(token[ai] ? { Authorization: `Bearer ${token[ai]}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as any };
  };
  const doi = async (d: unknown) => {
    const { body } = await goi('GET', '/admin/quyen-khoa-hoc', 'admin');
    const r = await goi('PUT', '/admin/quyen-khoa-hoc', 'admin', { doi: d, phienBan: body.data.cauHinh.phienBan });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    return r.body.data;
  };
  /** Mã trạng thái khi mở bài thứ 4 (ngoài phần thử) theo từng người. */
  const maTran = async (k: 'c' | 'a') => Object.fromEntries(await Promise.all((['khach', 'moi', 'cu', 'pro', 'admin'] as const).map(async (n) => [n, (await goi('GET', `/courses/${id[k]}/lessons/${bai[k][3]}`, n)).status])));
  const TU_DO = { khach: 401, moi: 200, cu: 200, pro: 200, admin: 200 };

  before(async () => {
    // Khoá VNPay GIẢ: đường mua chỉ ký URL cục bộ, không gọi mạng.
    for (const k of ['VNPAY_TMN_CODE', 'VNPAY_HASH_SECRET', 'VNPAY_RETURN_URL', 'VNPAY_IPN_URL']) process.env[k] ??= k.endsWith('URL') ? 'https://vnpay.test.invalid/x' : 'TEST';
    luuLai = await prisma.appSetting.findMany({ where: { key: { in: [KHOA_CAU_HINH, KHOA_NHAT_KY] } }, select: { key: true, value: true } });
    await prisma.appSetting.deleteMany({ where: { key: { in: [KHOA_CAU_HINH, KHOA_NHAT_KY] } } });
    xoaDemQuyen();
    const app = express();
    app.use(express.json());
    app.use('/api/v1/courses', (await import('./course.routes.js')).default);
    app.use('/api/v1/admin/quyen-khoa-hoc', (await import('./quyenKhoaHocAdmin.routes.js')).default);
    app.use('/api/v1/payments', (await import('./payment.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
    for (const n of ['moi', 'cu', 'pro', 'admin'] as const) {
      const u = await prisma.user.create({ data: { username: `${tag}_${n}`.replace(/-/g, '_'), email: `${tag}-${n}@example.com`, password: 'x', isPro: n === 'pro', ...(n === 'admin' ? { roles: { create: { roleId: role.id } } } : {}) } });
      uid[n] = u.id;
      token[n] = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: n === 'admin' ? ['ROLE_ADMIN'] : [], roleVersion: 0 }, config.jwtSecret);
    }
    semesterId = (await prisma.semester.create({ data: { name: tag, code: tag, ordinal: 100_000 + Math.floor(Math.random() * 1e9) } as any })).id;
    for (const k of ['c', 'a'] as const) {
      const c = await prisma.course.create({
        data: { slug: `${tag}-${k}`, title: `${k} ${tag}`, status: 'PUBLISHED', isPublished: true, accessType: 'FREE', isFree: true, semesterId: k === 'a' ? semesterId : null,
          sections: { create: [{ title: 'C1', sortOrder: 0, lessons: { create: Array.from({ length: 7 }, (_, i) => ({ title: `b${i}`, slug: `${tag}-${k}-${i}`, sortOrder: i, isPublished: true, content: 'x'.repeat(4500) })) } }] } } as any,
        include: { sections: { include: { lessons: { orderBy: { sortOrder: 'asc' } } } } },
      });
      id[k] = c.id; bai[k] = c.sections[0]!.lessons.map((l) => l.id);
      await prisma.enrollment.create({ data: { userId: uid.cu!, courseId: c.id, enrolledAt: new Date(Date.now() - 86_400_000) } });
    }
  });

  after(async () => {
    server?.close();
    await prisma.appSetting.deleteMany({ where: { key: { in: [KHOA_CAU_HINH, KHOA_NHAT_KY] } } }).catch(() => {});
    for (const r of luuLai) await prisma.appSetting.create({ data: r }).catch(() => {});
    const u = Object.values(uid) as number[];
    await prisma.courseOrder.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.enrollment.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.course.deleteMany({ where: { id: { in: [id.c, id.a] } } }).catch(() => {});
    await prisma.semester.delete({ where: { id: semesterId } }).catch(() => {});
    await prisma.userRole.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: u } } }).catch(() => {});
    await prisma.$disconnect();
  });

  it('mặc định: miễn phí cho mọi tài khoản; khách chỉ học thử; bản công khai nói đúng', async () => {
    assert.deepEqual(await maTran('c'), TU_DO);
    assert.deepEqual(await maTran('a'), TU_DO);
    const q = (await goi('GET', '/courses/quyen-hoc')).body.data;
    assert.deepEqual([q.courses.cheDo, q.academy.cheDo, q.courses.soBaiThu], ['FREE', 'FREE', 2]);
  });

  it('chỉ admin đổi được; dữ liệu sai ⇒ 400; phienBan cũ ⇒ 409', async () => {
    const than = { doi: { chung: { academy: { cheDo: 'PRO' } } }, phienBan: 0 };
    assert.equal((await goi('PUT', '/admin/quyen-khoa-hoc', 'khach', than)).status, 401);
    assert.equal((await goi('PUT', '/admin/quyen-khoa-hoc', 'pro', than)).status, 403);
    assert.equal((await goi('PUT', '/admin/quyen-khoa-hoc', 'admin', { doi: { chung: { academy: { cheDo: 'PAID' } } }, phienBan: 0 })).status, 400);
    assert.equal((await goi('PUT', '/admin/quyen-khoa-hoc', 'admin', { doi: { khoa: { [id.c]: { cheDo: 'PAID' } } }, phienBan: 0 })).body.code, 'PRICE_REQUIRED');
    assert.equal((await goi('PUT', '/admin/quyen-khoa-hoc', 'admin', { ...than, phienBan: 99 })).status, 409);
    assert.deepEqual(await maTran('a'), TU_DO, 'không lần nào ở trên được ghi');
  });

  it('Academy chỉ Pro: hiệu lực ngay, Courses không đụng; người đã ghi danh giữ quyền; xem trước đúng số và không ghi', async () => {
    const xem = await goi('POST', '/admin/quyen-khoa-hoc/xem-truoc', 'admin', { doi: { chung: { academy: { cheDo: 'PRO' } } } });
    assert.ok(xem.body.data.khoaHetMienPhi >= 1 && xem.body.data.nguoiGiuQuyen >= 1);
    assert.equal(xem.body.data.nguoiMatQuyen, 0);
    assert.deepEqual(await maTran('a'), TU_DO);
    await doi({ chung: { academy: { cheDo: 'PRO' } } });
    assert.deepEqual(await maTran('a'), { khach: 401, moi: 402, cu: 200, pro: 200, admin: 200 });
    assert.deepEqual(await maTran('c'), TU_DO);
    const k = (await goi('GET', `/courses/${tag}-a?gon=1`, 'moi')).body.data;
    assert.deepEqual([k.accessType, k.isFree, k.price, k.isEnrolled, k.hasPaidAccess], ['PRO', false, 0, false, false]);
    assert.equal((await goi('POST', `/courses/${id.a}/enroll`, 'moi', {})).body.code, 'COURSE_PRO_ONLY');
    const gon = (await goi('GET', `/courses/semester/${semesterId}?gon=1`)).body.data[0];
    assert.deepEqual([gon.accessType, gon.isFree], ['PRO', false]);
    assert.equal((await goi('GET', '/courses/quyen-hoc')).body.data.proMoThemKhoa, true);
  });

  it('tắt "giữ người cũ" ⇒ người ghi danh cũ mất quyền, trang không còn coi là đã ghi danh; bật lại thì có lại', async () => {
    const r = await doi({ giuNguoiCu: false });
    assert.ok(r.anhHuong.nguoiMatQuyen >= 1);
    assert.equal((await maTran('a')).cu, 402);
    assert.equal((await goi('GET', `/courses/${tag}-a`, 'cu')).body.data.isEnrolled, false);
    await doi({ giuNguoiCu: true });
    assert.equal((await maTran('a')).cu, 200);
  });

  it('từng khoá ghi đè mức chung; miễn phí tới ngày X; quá hạn thì về Pro', async () => {
    await doi({ khoa: { [id.a]: { cheDo: 'FREE' } } });
    assert.deepEqual(await maTran('a'), TU_DO);
    await doi({ khoa: { [id.a]: { cheDo: 'PRO', mienPhiToi: new Date(Date.now() + 86_400_000).toISOString() } } });
    assert.deepEqual(await maTran('a'), TU_DO);
    assert.ok((await goi('GET', `/courses/${tag}-a?gon=1`)).body.data.mienPhiToi);
    await doi({ khoa: { [id.a]: { cheDo: 'PRO', mienPhiToi: new Date(Date.now() - 3_600_000).toISOString() } } });
    assert.equal((await maTran('a')).moi, 402);
  });

  it('trả phí riêng: cần giá, đặt được đơn (kể cả người từng ghi danh mà không giữ quyền), Pro vẫn vào', async () => {
    await doi({ khoa: { [id.c]: { cheDo: 'PAID' } }, gia: { [id.c]: 120000 } });
    assert.deepEqual(await maTran('c'), { khach: 401, moi: 402, cu: 200, pro: 200, admin: 200 });
    const k = (await goi('GET', `/courses/${tag}-c?gon=1`)).body.data;
    assert.deepEqual([k.accessType, k.price], ['PAID', 120000]);
    assert.equal((await prisma.course.findUniqueOrThrow({ where: { id: id.c } })).accessType, 'FREE', 'cột CSDL không bị đụng ⇒ seed ghi lại cũng không đè');
    assert.equal((await goi('POST', '/payments/course', 'cu', { courseId: id.c })).status, 409);
    const mua = await goi('POST', '/payments/course', 'moi', { courseId: id.c });
    assert.ok([200, 201].includes(mua.status), JSON.stringify(mua.body));
    // Seed chạy lại sau deploy: ghi đè metadata ⇒ chế độ vẫn là PAID.
    await prisma.course.update({ where: { id: id.c }, data: { accessType: 'FREE', isFree: true } });
    assert.equal((await maTran('c')).moi, 402);
  });

  it('số bài học thử 0–5 áp cho cả nhãn lẫn cửa bài học', async () => {
    const nhan = async () => (await goi('GET', `/courses/${tag}-c`)).body.data.sections[0].lessons.filter((l: any) => l.isFreePreview).length;
    for (const n of [0, 1, 5]) {
      await doi({ khoa: { [id.c]: { cheDo: 'PAID', soBaiThu: n } } });
      assert.equal(await nhan(), n);
      assert.equal((await goi('GET', `/courses/${id.c}/lessons/${bai.c[0]}`)).status, n > 0 ? 200 : 401);
      assert.equal((await goi('GET', `/courses/${id.c}/lessons/${bai.c[5]}`)).status, 401);
    }
  });

  it('nhật ký ghi ai, lúc nào, từ gì sang gì', async () => {
    const nk = (await goi('GET', '/admin/quyen-khoa-hoc', 'admin')).body.data.nhatKy;
    assert.ok(nk.length >= 8);
    assert.match(nk[0].ten, /admin$/);
    assert.ok(nk.some((n: any) => n.doi.some((x: any) => x.gi === 'Mức chung Academy' && x.tu === 'FREE' && x.sang === 'PRO')));
  });
});
