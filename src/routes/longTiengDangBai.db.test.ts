/**
 * Lịch đăng bài của app CT Studio lên feed (đợt N) — HTTP thật trên Postgres cục bộ đã migrate; không có CSDL ⇒ TỰ BỎ QUA.
 * R2 = kho giả trong RAM (sandbox tự bật khi test). Chạy:
 *   WORK_DB_TEST=1 STORAGE_SANDBOX=1 npx tsx --test src/routes/longTiengDangBai.db.test.ts
 *
 * Phủ: mã ctlt_ xin URL tải lên (khoá dưới tiền tố của chính mình) · chặn kiểu/cỡ sai · tạo bài VIDEO + link feed ·
 * gọi lại cùng khoá ⇒ cùng bài (không đăng trùng) · khoá của người khác ⇒ 403 · chưa tải lên ⇒ 409 · không mã ⇒ 401.
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';

import { prisma } from '../config/database.js';
import { closeRedis } from '../config/redis.js';
import { putObject } from '../config/r2.js';
import { errorHandler } from '../middleware/errorHandler.js';
import * as lt from '../services/longTieng.service.js';

async function coCsdl(): Promise<boolean> {
  const url = process.env.DATABASE_URL;
  if (!url) return false;
  try {
    if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(url).hostname)) return false;
    await Promise.race([
      prisma.$queryRaw`SELECT 1 FROM "long_tieng_ma_ket_noi" LIMIT 1`,
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
    ]);
    return true;
  } catch {
    return false;
  }
}

const RUN = await coCsdl();
const tag = `ltdb${Date.now().toString(36)}`;
const userIds: number[] = [];

describe('CT Studio lịch đăng bài → feed (HTTP + DB thật)', { skip: !RUN ? 'không có CSDL cục bộ đã migrate' : false }, () => {
  let base = '';
  let server: import('node:http').Server;
  let ma = '';
  let maKhac = '';
  let uid = 0;
  let uidKhac = 0;

  async function mkAdmin(name: string): Promise<number> {
    const u = await prisma.user.create({ data: { username: `${tag}_${name}`, email: `${tag}_${name}@example.invalid` } });
    userIds.push(u.id);
    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, create: { name: 'ROLE_ADMIN' }, update: {} });
    await prisma.userRole.create({ data: { userId: u.id, roleId: role.id } });
    return u.id;
  }
  async function goi(auth: string | null, method: string, p: string, body?: unknown) {
    const res = await fetch(`${base}/api/v1/long-tieng${p}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as any;
    return { status: res.status, data: json.data, code: json.code as string | undefined };
  }

  before(async () => {
    const mod = await import('./longTieng.routes.js');
    const app = express();
    app.use(express.json());
    app.use('/api/v1/long-tieng', mod.default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    uid = await mkAdmin('a');
    uidKhac = await mkAdmin('b');
    ma = ((await lt.taoMa(uid, 'thử đăng bài')) as { ma: string }).ma;
    maKhac = ((await lt.taoMa(uidKhac, 'thử khác')) as { ma: string }).ma;
  });

  after(async () => {
    server?.close();
    await prisma.socialPost.deleteMany({ where: { authorId: { in: userIds } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: userIds } } }).catch(() => {});
    await prisma.$disconnect().catch(() => {});
    await closeRedis().catch(() => {});
  });

  it('không mã ⇒ 401', async () => {
    assert.equal((await goi(null, 'POST', '/dang-bai/tai-len', { loai: 'video', kieu: 'video/mp4', co: 10 })).status, 401);
  });

  it('xin URL tải lên: khoá dưới tiền tố của chính mình; kiểu / cỡ sai ⇒ 400', async () => {
    const r = await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'video', ten: 'bai.mp4', kieu: 'video/mp4', co: 1000 });
    assert.equal(r.status, 200);
    assert.match(r.data.khoa, new RegExp(`^video/u${uid}/long-tieng-dang-bai/.+\\.mp4$`));
    assert.equal(typeof r.data.url, 'string');
    const a = await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'anh', ten: 'bia.jpg', kieu: 'image/jpeg', co: 500 });
    assert.match(a.data.khoa, new RegExp(`^images/post/u${uid}/long-tieng-dang-bai/`));
    assert.equal((await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'video', kieu: 'text/html', co: 10 })).status, 400);
    assert.equal((await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'anh', kieu: 'image/jpeg', co: 50 * 1024 * 1024 })).status, 400);
    assert.equal((await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'exe', kieu: 'video/mp4', co: 10 })).status, 400);
  });

  it('tạo bài VIDEO + link feed; gọi lại cùng khoá ⇒ cùng bài; chưa tải lên ⇒ 409; khoá người khác ⇒ 403', async () => {
    const v = await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'video', ten: 'bai.mp4', kieu: 'video/mp4', co: 4 });
    const a = await goi(ma, 'POST', '/dang-bai/tai-len', { loai: 'anh', ten: 'bia.jpg', kieu: 'image/jpeg', co: 3 });
    const than = { noiDung: 'Mình thử đăng bài\n\n#ctstudio', video: { khoa: v.data.khoa, rong: 1080, cao: 1920, thoiLuong: 42, ten: 'bai.mp4' }, anhBia: { khoa: a.data.khoa } };

    assert.equal((await goi(ma, 'POST', '/dang-bai/bai', than)).status, 409); // chưa có object
    await putObject(v.data.khoa, Buffer.from('mp4!'), 'video/mp4');
    await putObject(a.data.khoa, Buffer.from('jpg'), 'image/jpeg');

    const r = await goi(ma, 'POST', '/dang-bai/bai', than);
    assert.equal(r.status, 201);
    assert.ok(Number.isInteger(r.data.id));
    assert.match(r.data.link, new RegExp(`/feed\\?post=${r.data.id}$`));
    const bai = await prisma.socialPost.findUnique({ where: { id: r.data.id }, include: { media: true } });
    assert.equal(bai?.authorId, uid);
    assert.equal(bai?.type, 'VIDEO');
    assert.equal(bai?.visibility, 'PUBLIC');
    assert.equal(bai?.content, 'Mình thử đăng bài\n\n#ctstudio');
    assert.equal(bai?.media.length, 1);
    assert.equal(bai?.media[0]!.height, 1920);
    assert.ok(bai?.media[0]!.thumbnail?.includes('long-tieng-dang-bai'));

    const lai = await goi(ma, 'POST', '/dang-bai/bai', than);
    assert.equal(lai.status, 200);
    assert.equal(lai.data.id, r.data.id);
    assert.equal(await prisma.socialPost.count({ where: { authorId: uid } }), 1);

    // Người khác dùng khoá của mình ⇒ 403 (kể cả khi object có thật).
    assert.equal((await goi(maKhac, 'POST', '/dang-bai/bai', than)).status, 403);
    assert.equal((await goi(ma, 'POST', '/dang-bai/bai', { ...than, video: { khoa: `video/u${uidKhac}/long-tieng-dang-bai/x.mp4` } })).status, 403);
    assert.equal((await goi(ma, 'POST', '/dang-bai/bai', { ...than, video: { khoa: `video/u${uid}/khac/x.mp4` } })).status, 403);
    assert.equal((await goi(ma, 'POST', '/dang-bai/bai', { ...than, noiDung: '' })).status, 400);
  });
});
