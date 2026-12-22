/**
 * /api/v1/giao-dien — giao diện mới / cũ của khoá ngôn ngữ: ai đọc được, ai đổi được (22/12/2026).
 *   WORK_DB_TEST=1 npx tsx --test src/routes/giaoDien.db.test.ts
 * ⚠️ Dùng khoá cấu hình chung trong app_settings: chỉ chạy trên CSDL test; cấu hình có sẵn được trả lại sau khi chạy.
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { _xoaDemGiaoDien } from '../services/giaoDien/giaoDienWeb.js';

const KHOA = 'giao_dien_web';
const tag = `vgd_${randomBytes(3).toString('hex')}`;

describe('Giao diện mới / cũ của khoá', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  let base = ''; let server: import('node:http').Server; let cu: string | null | undefined;
  const token: Record<string, string> = {}; const uid: number[] = [];
  const goi = async (method: string, p: string, ai?: string, body?: unknown) => {
    const r = await fetch(`${base}/api/v1/giao-dien${p}`, { method, headers: { 'Content-Type': 'application/json', ...(ai ? { Authorization: `Bearer ${token[ai]}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, cache: r.headers.get('cache-control'), data: ((await r.json().catch(() => ({}))) as { data?: { voKhoa?: unknown; nenAdmin?: string } }).data };
  };

  before(async () => {
    cu = (await prisma.appSetting.findUnique({ where: { key: KHOA } }))?.value;
    await prisma.appSetting.deleteMany({ where: { key: KHOA } });
    _xoaDemGiaoDien();
    const app = express();
    app.use(express.json());
    app.use('/api/v1/giao-dien', (await import('./giaoDien.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
    for (const n of ['thuong', 'admin']) {
      const u = await prisma.user.create({ data: { username: `${tag}_${n}`, email: `${tag}-${n}@example.com`, password: 'x', ...(n === 'admin' ? { roles: { create: { roleId: role.id } } } : {}) } });
      uid.push(u.id);
      token[n] = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: n === 'admin' ? ['ROLE_ADMIN'] : [], roleVersion: 0 }, config.jwtSecret);
    }
  });
  after(async () => {
    await prisma.user.deleteMany({ where: { id: { in: uid } } });
    await prisma.appSetting.deleteMany({ where: { key: KHOA } });
    if (cu !== undefined) await prisma.appSetting.create({ data: { key: KHOA, value: cu } });
    server?.close();
    await prisma.$disconnect();
  });

  it('khách đọc được, có đệm ngắn, mặc định là bản mới', async () => {
    const r = await goi('GET', '/');
    assert.equal(r.status, 200);
    assert.equal(r.cache, 'public, max-age=60');
    assert.deepEqual(r.data?.voKhoa, { nhat: 'moi', anh: 'moi', trung: 'moi', sanh: 'moi' });
  });

  it('chỉ admin đổi được', async () => {
    assert.equal((await goi('PUT', '/admin', undefined, { voKhoa: { nhat: 'cu' } })).status, 401);
    assert.equal((await goi('PUT', '/admin', 'thuong', { voKhoa: { nhat: 'cu' } })).status, 403);
    assert.equal(((await goi('GET', '/')).data?.voKhoa as { nhat: string }).nhat, 'moi');
  });

  it('admin đổi một khoá: khoá khác và cài đặt khác giữ nguyên; giá trị lạ ⇒ 400', async () => {
    assert.equal((await goi('PUT', '/admin', 'admin', { nenAdmin: 'xanh' })).status, 200);
    const r = await goi('PUT', '/admin', 'admin', { voKhoa: { nhat: 'cu' } });
    assert.equal(r.status, 200);
    assert.deepEqual([r.data?.voKhoa, r.data?.nenAdmin], [{ nhat: 'cu', anh: 'moi', trung: 'moi', sanh: 'moi' }, 'xanh']);
    assert.equal((await goi('PUT', '/admin', 'admin', { voKhoa: { nhat: 'v2' } })).status, 400);
    _xoaDemGiaoDien();
    assert.deepEqual((await goi('GET', '/')).data?.voKhoa, { nhat: 'cu', anh: 'moi', trung: 'moi', sanh: 'moi' });
  });
});
