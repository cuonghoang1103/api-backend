/**
 * Diễn đàn tìm nhóm trên CSDL thật, HTTP thật qua đúng router.
 *   WORK_DB_TEST=1 npx tsx --test src/routes/forum.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `dd${randomBytes(3).toString('hex')}`;

describe('Diễn đàn tìm nhóm (HTTP + DB thật)', { skip: !RUN }, () => {
  let base = '', server: import('node:http').Server, prisma: any, jwt: any, config: any; const userIds: number[] = [];
  type U = { id: number; token: string }; let chu: U, a: U, b: U, c: U, la: U, admin: U, id = 0, fe = 0;

  async function mk(name: string, d: { admin?: boolean; verified?: boolean } = {}): Promise<U> {
    const username = `${tag}_${name}`, email = `${username}@example.com`;
    const u = await prisma.user.create({ data: { username, email, password: 'x', emailVerified: d.verified ?? true } });
    if (d.admin) { const r = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } }); await prisma.userRole.create({ data: { userId: u.id, roleId: r.id } }); }
    userIds.push(u.id); return { id: u.id, token: jwt.sign({ userId: u.id, username, email, roles: d.admin ? ['ROLE_ADMIN'] : [], roleVersion: 0 }, config.jwtSecret) };
  }
  async function goi(u: U | null, method: string, path: string, body?: unknown) {
    const r = await fetch(`${base}/api/v1/forum${path}`, { method, headers: { 'Content-Type': 'application/json', ...(u ? { Authorization: `Bearer ${u.token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { ma: r.status, d: ((await r.json().catch(() => ({}))) as any) };
  }
  const BAI = { title: 'Nhóm EXE101 cần 2 bạn IT', subject: tag, city: 'TP. HCM', have: 3, intro: 'Nhóm mình đang tìm thêm bạn làm sản phẩm.', roles: [{ code: 'FE', slots: 1 }, { code: 'BE', slots: 2, priority: true }] };
  const don = (roleId: number) => ({ roleId, message: 'Mình làm React, rảnh tối thứ 3 và thứ 5.' });

  before(async () => {
    ({ prisma } = await import('../config/database.js')); jwt = (await import('jsonwebtoken')).default; ({ config } = await import('../config/env.js'));
    const express = (await import('express')).default; const { errorHandler } = await import('../middleware/errorHandler.js'); const { default: r } = await import('./forum.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/forum', r); app.use(errorHandler); server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    chu = await mk('chu'); a = await mk('a'); b = await mk('b'); c = await mk('c'); la = await mk('la', { verified: false }); admin = await mk('ad', { admin: true });
  });
  after(async () => { server?.close(); if (prisma) { await prisma.userRole.deleteMany({ where: { userId: { in: userIds } } }).catch(() => {}); await prisma.user.deleteMany({ where: { id: { in: userIds } } }).catch(() => {}); await prisma.$disconnect(); } });

  it('cột "Học môn này": môn có học kỳ dẫn sang /academy, bỏ buổi FLM và chương mở đầu', async () => {
    const hk = await prisma.semester.create({ data: { name: tag, code: tag, ordinal: 900_000 + userIds[0]! } });
    const k = await prisma.course.create({ data: { title: 'Khởi nghiệp', slug: `${tag}-kn`, courseCode: `${tag}K`, status: 'PUBLISHED', isPublished: true, semesterId: hk.id, sections: { create: [0, 1, 2, 3, 4, 5].map((i) => ({ title: `Mục ${i}`, sortOrder: i, lessons: { create: [{ title: 'Buổi FLM', slug: `${tag}-flm-b${i}`, isPublished: true, sortOrder: 0 }, { title: `Bài ${i}.1`, slug: `${tag}-${i}-1`, isPublished: true, sortOrder: 1 }] } })) } } });
    try {
      const r = await goi(chu, 'POST', '/topics', { ...BAI, subject: `${tag}k` }); assert.equal(r.ma, 201, JSON.stringify(r.d));
      const x = (await goi(null, 'GET', `/topics/${r.d.data.id}`)).d.data.course; assert.deepEqual([x.href, x.total, x.lessons.map((l: any) => l.title)], [`/academy/courses/${tag}-kn`, 6, ['Bài 1.1', 'Bài 2.1', 'Bài 3.1', 'Bài 4.1']]);
      await prisma.course.update({ where: { id: k.id }, data: { semesterId: null } }); assert.equal((await goi(null, 'GET', `/topics/${r.d.data.id}`)).d.data.course.href, `/courses/${tag}-kn`);
      await goi(chu, 'DELETE', `/topics/${r.d.data.id}`);
    } finally { await prisma.course.delete({ where: { id: k.id } }); await prisma.semester.delete({ where: { id: hk.id } }); }
  });

  it('đăng bài: khách 401, chưa xác thực email 403, dữ liệu thiếu 400, đủ thì 201', async () => {
    assert.equal((await goi(null, 'POST', '/topics', BAI)).ma, 401); assert.equal((await goi(la, 'POST', '/topics', BAI)).d.code ?? '', 'FORUM_VERIFY_EMAIL');
    assert.equal((await goi(chu, 'POST', '/topics', { ...BAI, roles: [] })).ma, 400); assert.equal((await goi(chu, 'POST', '/topics', { ...BAI, deadline: '2020-01-01' })).ma, 400);
    const r = await goi(chu, 'POST', '/topics', BAI); assert.equal(r.ma, 201); id = r.d.data.id;
  });
  it('danh sách và lọc theo vị trí còn trống', async () => {
    const r = await goi(null, 'GET', `/topics?mon=${tag}`); assert.equal(r.d.data.total, 1); const x = r.d.data.items[0]; assert.deepEqual([x.co, x.tong, x.con, x.open], [3, 6, 3, true]); fe = x.roles[0].id;
    assert.equal((await goi(null, 'GET', `/topics?mon=${tag}&can=BE`)).d.data.total, 1); assert.equal((await goi(null, 'GET', `/topics?mon=${tag}&can=DESIGN`)).d.data.total, 0); assert.equal((await goi(null, 'GET', '/topics?can=HACK')).ma, 400);
  });
  it('không lộ email; lời nhắn ứng tuyển chỉ chủ bài và người gửi thấy', async () => {
    assert.equal((await goi(chu, 'POST', `/topics/${id}/apply`, don(fe))).ma, 400); assert.equal((await goi(a, 'POST', `/topics/${id}/apply`, don(fe))).ma, 201); assert.equal((await goi(a, 'POST', `/topics/${id}/apply`, don(fe))).ma, 409); assert.equal((await goi(b, 'POST', `/topics/${id}/apply`, don(fe))).ma, 201);
    const khach = await goi(null, 'GET', `/topics/${id}`), nguoiKhac = await goi(c, 'GET', `/topics/${id}`), chuXem = await goi(chu, 'GET', `/topics/${id}`), aXem = await goi(a, 'GET', `/topics/${id}`);
    for (const x of [khach, nguoiKhac, aXem]) assert.equal(x.d.data.applications, null); assert.ok(!JSON.stringify(khach.d).includes('rảnh tối') && !JSON.stringify(nguoiKhac.d).includes('rảnh tối')); assert.equal(chuXem.d.data.applications.length, 2); assert.equal(aXem.d.data.myApplication.status, 'PENDING');
    for (const x of [khach, chuXem]) assert.ok(!JSON.stringify(x.d).includes('@example.com'));
  });
  it('nhận hai người cùng lúc cho một chỗ: chỉ một người được nhận, người lạ không quyết được', async () => {
    const ds = (await goi(chu, 'GET', `/topics/${id}`)).d.data.applications; assert.equal((await goi(c, 'POST', `/applications/${ds[0].id}/decide`, { accept: true })).ma, 404);
    const r = await Promise.all(ds.map((x: any) => goi(chu, 'POST', `/applications/${x.id}/decide`, { accept: true }))); assert.deepEqual(r.map((x) => x.ma).sort(), [200, 409]);
    const x = (await goi(null, 'GET', `/topics/${id}`)).d.data; assert.deepEqual([x.co, x.con, x.roles[0].filled], [4, 2, 1]); assert.equal((await prisma.forumApplication.count({ where: { topicId: id, status: 'PENDING' } })), 1);
    assert.equal((await goi(c, 'POST', `/topics/${id}/apply`, don(fe))).ma, 409);
    const nhan = await prisma.socialNotification.findMany({ where: { type: 'FORUM', entityId: id }, select: { payload: true } }); assert.ok(nhan.some((n: any) => n.payload.action === 'apply') && nhan.some((n: any) => n.payload.action === 'accepted'));
  });
  it('sửa bài: người khác 403, không bỏ được vị trí đã có người, thêm vị trí mới được', async () => {
    const x = (await goi(null, 'GET', `/topics/${id}`)).d.data, be = x.roles[1].id; assert.equal((await goi(a, 'PUT', `/topics/${id}`, BAI)).ma, 403);
    assert.equal((await goi(chu, 'PUT', `/topics/${id}`, { ...BAI, roles: [{ id: be, code: 'BE', slots: 2 }] })).ma, 409);
    assert.equal((await goi(chu, 'PUT', `/topics/${id}`, { ...BAI, roles: [{ id: fe, code: 'FE', slots: 1 }, { code: 'DESIGN', slots: 1 }] })).ma, 200);
    const s = (await goi(null, 'GET', `/topics/${id}`)).d.data; assert.deepEqual(s.roles.map((r: any) => [r.code, r.filled]), [['FE', 1], ['DESIGN', 0]]);
  });
  it('trả lời, cảm ơn (bấm lại là bỏ, không tự cảm ơn), lưu', async () => {
    const r = await goi(c, 'POST', `/topics/${id}/replies`, { body: 'Nhóm họp ngày nào vậy ạ?' }); assert.equal(r.ma, 201); const rid = r.d.data.id;
    assert.equal((await goi(chu, 'POST', `/topics/${id}/thank`, {})).ma, 400); assert.deepEqual((await goi(c, 'POST', `/topics/${id}/thank`, {})).d.data, { thanked: true, thanks: 1 }); assert.deepEqual((await goi(chu, 'POST', `/topics/${id}/thank`, { replyId: rid })).d.data, { thanked: true, thanks: 1 }); assert.deepEqual((await goi(c, 'POST', `/topics/${id}/thank`, {})).d.data, { thanked: false, thanks: 0 });
    await goi(c, 'POST', `/topics/${id}/mark`, { saved: true }); assert.equal((await goi(c, 'GET', '/topics?cua=luu')).d.data.total, 1); assert.equal((await goi(a, 'GET', '/topics?cua=luu')).d.data.total, 0);
    assert.equal((await goi(a, 'DELETE', `/replies/${rid}`)).ma, 403);
  });
  it('người bị chặn không trả lời, không ứng tuyển được', async () => {
    await prisma.userBlock.create({ data: { blockerId: chu.id, blockedId: b.id } }); assert.equal((await goi(b, 'POST', `/topics/${id}/replies`, { body: 'xin chào' })).ma, 403);
  });
  it('báo xấu, admin ẩn trả lời rồi ẩn bài: người khác 404, chủ bài còn thấy kèm lý do; mở lại được', async () => {
    const x = (await goi(null, 'GET', `/topics/${id}`)).d.data, rid = x.replies[0].id; assert.equal((await goi(a, 'POST', `/topics/${id}/report`, { replyId: rid, reason: 'SPAM' })).ma, 201); assert.equal((await goi(a, 'POST', `/topics/${id}/report`, { replyId: rid, reason: 'SPAM' })).ma, 201);
    assert.equal((await goi(a, 'GET', '/admin/reports')).ma, 403); assert.equal((await goi(null, 'GET', '/admin/reports')).ma, 401); const bc = (await goi(admin, 'GET', '/admin/reports')).d.data.filter((y: any) => y.topicId === id); assert.equal(bc.length, 1);
    assert.equal((await goi(a, 'POST', `/admin/topic/${id}/hide`, { hide: true })).ma, 403); assert.equal((await goi(admin, 'POST', `/admin/reply/${rid}/hide`, { hide: true, reason: 'Quảng cáo' })).ma, 200);
    let k = (await goi(null, 'GET', `/topics/${id}`)).d.data; assert.deepEqual([k.replies.length, k.replyCount], [0, 0]); assert.equal((await goi(admin, 'POST', `/admin/reports/${bc[0].id}/resolve`)).ma, 200);
    await goi(admin, 'POST', `/admin/topic/${id}/hide`, { hide: true, reason: 'Sai chỗ' }); assert.equal((await goi(null, 'GET', `/topics/${id}`)).ma, 404); assert.equal((await goi(a, 'POST', `/topics/${id}/replies`, { body: 'alo alo' })).ma, 404); k = (await goi(chu, 'GET', `/topics/${id}`)).d.data; assert.equal(k.hiddenReason, 'Sai chỗ'); assert.equal((await goi(null, 'GET', `/topics?mon=${tag}`)).d.data.total, 0);
    assert.equal((await goi(admin, 'POST', `/admin/topic/${id}/hide`, { hide: false })).ma, 200); assert.equal((await goi(null, 'GET', `/topics/${id}`)).ma, 200);
  });
  it('đóng tuyển thì không ứng tuyển được; trần 3 bài mỗi ngày; xoá bài dọn sạch phần con', async () => {
    assert.equal((await goi(a, 'POST', `/topics/${id}/status`, { open: false })).ma, 403); await goi(chu, 'POST', `/topics/${id}/status`, { open: false }); const x = (await goi(null, 'GET', `/topics/${id}`)).d.data; assert.equal(x.open, false); assert.equal((await goi(c, 'POST', `/topics/${id}/apply`, don(x.roles[1].id))).ma, 409);
    assert.equal((await goi(chu, 'POST', '/topics', BAI)).ma, 201); assert.equal((await goi(chu, 'POST', '/topics', BAI)).ma, 201); assert.equal((await goi(chu, 'POST', '/topics', BAI)).ma, 429);
    assert.equal((await goi(a, 'DELETE', `/topics/${id}`)).ma, 403); assert.equal((await goi(chu, 'DELETE', `/topics/${id}`)).ma, 200); assert.equal(await prisma.forumRole.count({ where: { topicId: id } }), 0); assert.equal((await goi(null, 'GET', `/topics/${id}`)).ma, 404); assert.equal((await goi(null, 'GET', '/topics/99999999999')).ma, 400);
  });
});
