/**
 * Quyền các tuyến ADMIN của trang Nhạc — qua HTTP thật trên Postgres cục bộ (08/12/2026).
 * Không có CSDL ⇒ TỰ BỎ QUA (cùng khuôn crm.db.test.ts).
 *   WORK_DB_TEST=1 npx tsx --test src/routes/music.admin.db.test.ts
 *
 * Phủ: POST /admin/tracks/:id/luu-r2 · POST /admin/tracks/tu-youtube · DELETE /tracks/:id ·
 * PATCH /tracks/:id/duration · PUT /tracks/:id · GET /admin/tracks · POST /admin/youtube-import.
 * Mỗi tuyến: khách ⇒ 401, tài khoản thường ⇒ 403, admin đã bật MFA mà chưa xác minh ⇒ 403 MFA_REQUIRED,
 * admin đủ MFA ⇒ chạy. (`PATCH duration` cố ý mở cho mọi tài khoản đăng nhập — chỉ điền khi cột trống.)
 *
 * KHÔNG ra mạng:
 *  - yt-dlp = một script giả (YT_DLP_PATH) ghi ra tệp .mp3 vài KB;
 *  - fetch tới googleapis.com / i.ytimg.com trả dữ liệu giả, mọi host khác ngoài 127.0.0.1 ⇒ ném lỗi;
 *  - dns.lookup của *.ytimg.com trả một IP công khai giả (chốt SSRF của downloadImageToR2);
 *  - R2: chạy dưới `node --test` ⇒ storage sandbox TỰ BẬT (kho trong RAM, xem src/config/storageSandbox.ts).
 */
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

// ─── Môi trường giả — PHẢI đặt trước khi nạp config / service (chúng đọc env lúc nạp module) ───
const thuMucGia = mkdtempSync(path.join(os.tmpdir(), 'nhac-admin-test-'));
const ytDlpGia = path.join(thuMucGia, 'yt-dlp');
writeFileSync(
  ytDlpGia,
  `#!/usr/bin/env node
const a = process.argv.slice(2);
const i = a.indexOf('-o');
const ra = a[i + 1].replace('%(ext)s', 'mp3');
require('fs').writeFileSync(ra, Buffer.concat([Buffer.from('ID3'), Buffer.alloc(4096, 1)]));
`,
);
chmodSync(ytDlpGia, 0o755);
// Dọn cả khi bộ test tự bỏ qua (không có CSDL ⇒ hook `after` không chạy).
process.on('exit', () => rmSync(thuMucGia, { recursive: true, force: true }));
process.env.YT_DLP_PATH = ytDlpGia;
process.env.YOUTUBE_API_KEY = 'khoa-gia-cho-test';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';

const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const fetchThat = globalThis.fetch;
const daGoiNgoai: string[] = [];
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  if (url.hostname === '127.0.0.1') return fetchThat(input, init);
  daGoiNgoai.push(url.hostname);
  if (url.hostname === 'www.googleapis.com' && url.pathname === '/youtube/v3/videos') {
    const id = url.searchParams.get('id');
    return new Response(JSON.stringify({
      items: [{
        snippet: { title: `Bài thử ${id}`, channelTitle: 'Kênh Thử', thumbnails: { high: { url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } } },
        contentDetails: { duration: 'PT3M21S' },
      }],
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  if (url.hostname === 'i.ytimg.com') {
    return new Response(PNG_1x1, { status: 200, headers: { 'content-type': 'image/png' } });
  }
  throw new Error(`test: chặn gọi mạng ra ${url.hostname}`);
}) as typeof fetch;

const dnsP = (await import('node:dns/promises')).default as unknown as { lookup: (...a: unknown[]) => Promise<unknown> };
const lookupThat = dnsP.lookup.bind(dnsP);
dnsP.lookup = async (host: unknown, ...rest: unknown[]) => {
  if (typeof host === 'string' && /(^|\.)ytimg\.com$/.test(host)) return [{ address: '142.250.1.1', family: 4 }];
  if (typeof host === 'string' && !/^(localhost|127\.0\.0\.1)$/.test(host)) throw new Error(`test: chặn DNS ${host}`);
  return lookupThat(host, ...rest);
};

const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { closeRedis } = await import('../config/redis.js');
const { errorHandler } = await import('../middleware/errorHandler.js');

async function coCsdl(): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1 FROM "music_tracks" LIMIT 1`,
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
    ]);
    return true;
  } catch {
    return false;
  }
}

const RUN = await coCsdl();
const tag = `nhac${Date.now().toString(36)}`;
const userIds: number[] = [];
const trackIds = new Set<number>();
/** Mã video 11 ký tự riêng cho lượt chạy này — không đụng bài thật nào trong CSDL dev. */
const maVideo = (n: number) => `${tag}${n}`.padEnd(11, 'x').slice(-11).replace(/[^A-Za-z0-9_-]/g, '_');

type U = { id: number; token: string };

describe('Nhạc — tuyến ADMIN (HTTP + DB thật)', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = '';
  let server: import('node:http').Server;
  let thuong: U;
  let adminChuaXacMinh: U;
  let admin: U;

  async function mkUser(name: string, opts: { admin?: boolean; mfa?: 'khong' | 'chua-xac-minh' | 'da-xac-minh' } = {}): Promise<U> {
    const email = `${tag}_${name}@example.invalid`;
    const batMfa = opts.mfa === 'chua-xac-minh' || opts.mfa === 'da-xac-minh';
    const batLuc = new Date(Math.floor(Date.now() / 1000 - 60) * 1000);
    const u = await prisma.user.create({
      data: { username: `${tag}_${name}`, email, ...(batMfa ? { mfaEnabled: true, mfaEnabledAt: batLuc } : {}) },
    });
    userIds.push(u.id);
    if (opts.admin) {
      const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
      await prisma.userRole.create({ data: { userId: u.id, roleId: role.id } });
    }
    const roleVersion = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id }, select: { roleVersion: true } })).roleVersion ?? 0);
    const claims: Record<string, unknown> = { userId: u.id, username: u.username, email, roles: opts.admin ? ['ADMIN'] : [], roleVersion };
    if (opts.mfa === 'da-xac-minh') claims.mfaAt = Math.floor(Date.now() / 1000);
    return { id: u.id, token: jwt.sign(claims, config.jwtSecret) };
  }

  async function call(u: U | null, method: string, p: string, body?: unknown) {
    const res = await fetch(`${base}/api/v1/music${p}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(u ? { Authorization: `Bearer ${u.token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as any;
    return { status: res.status, data: json.data, code: (json.code ?? json.error?.code) as string | undefined, raw: json };
  }

  async function baiYouTube(n: number, over: Record<string, unknown> = {}) {
    const id = maVideo(n);
    const t = await prisma.musicTrack.create({
      data: {
        title: `${tag} bài ${n}`, artist: 'Thử', audioUrl: `https://www.youtube.com/watch?v=${id}`,
        coverImage: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, durationSeconds: 200, ...over,
      },
    });
    trackIds.add(t.id);
    return t;
  }

  /** Bốn lớp người gọi — khách 401, thường 403, admin chưa xác minh MFA 403 MFA_REQUIRED. */
  async function chiAdmin(method: string, p: string, body?: unknown) {
    assert.equal((await call(null, method, p, body)).status, 401, `${method} ${p} — khách phải 401`);
    const r1 = await call(thuong, method, p, body);
    assert.equal(r1.status, 403, `${method} ${p} — tài khoản thường phải 403`);
    const r2 = await call(adminChuaXacMinh, method, p, body);
    assert.equal(r2.status, 403, `${method} ${p} — admin chưa xác minh MFA phải 403`);
    assert.equal(r2.code, 'MFA_REQUIRED');
  }

  before(async () => {
    const { default: musicRoutes } = await import('./music.routes.js');
    const app = express();
    app.use(express.json());
    app.use('/api/v1/music', musicRoutes);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    thuong = await mkUser('thuong');
    adminChuaXacMinh = await mkUser('admin_chua', { admin: true, mfa: 'chua-xac-minh' });
    admin = await mkUser('admin', { admin: true, mfa: 'da-xac-minh' });
  });

  after(async () => {
    server?.close();
    // Bài do tuyến tạo ra (tu-youtube / youtube-import) — dò theo mã video của lượt này.
    const them = await prisma.musicTrack.findMany({
      where: { OR: [{ audioUrl: { contains: tag.slice(-6) } }, { publicId: { contains: tag.slice(-6) } }, { title: { contains: tag } }] },
      select: { id: true },
    });
    for (const t of them) trackIds.add(t.id);
    if (trackIds.size) await prisma.musicTrack.deleteMany({ where: { id: { in: [...trackIds] } } });
    await prisma.userRole.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect().catch(() => {});
    await closeRedis().catch(() => {});
    globalThis.fetch = fetchThat;
    dnsP.lookup = lookupThat;
  });

  it('GET /admin/tracks — chỉ ADMIN (trước 08/12 mọi tài khoản đọc được cả bài đã ẩn)', async () => {
    const an = await baiYouTube(1, { active: false });
    await chiAdmin('GET', `/admin/tracks?keyword=${encodeURIComponent(tag)}&includeInactive=true`);
    const r = await call(admin, 'GET', `/admin/tracks?keyword=${encodeURIComponent(tag)}&includeInactive=true`);
    assert.equal(r.status, 200);
    assert.ok((r.data as Array<{ id: number }>).some((t) => t.id === an.id), 'admin thấy bài đã ẩn');
  });

  it('POST /admin/youtube-import — chỉ ADMIN; admin thêm được bài (YouTube API giả)', async () => {
    const url = `https://youtu.be/${maVideo(2)}`;
    await chiAdmin('POST', '/admin/youtube-import', { url });
    assert.equal(await prisma.musicTrack.count({ where: { audioUrl: { contains: maVideo(2) } } }), 0, 'người bị chặn không được tạo dòng nào');
    const r = await call(admin, 'POST', '/admin/youtube-import', { url });
    assert.equal(r.status, 201, JSON.stringify(r.raw));
    trackIds.add(r.data.id);
    assert.equal(r.data.title, `Bài thử ${maVideo(2)}`);
    assert.equal(r.data.durationSeconds, 201);
  });

  it('POST /admin/tracks/:id/luu-r2 — chỉ ADMIN; admin rút về R2 (yt-dlp giả + kho R2 sandbox), lần hai báo đã có', async () => {
    const t = await baiYouTube(3);
    await chiAdmin('POST', `/admin/tracks/${t.id}/luu-r2`);
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } })).localPath, null, 'bị chặn thì chưa rút');
    const r = await call(admin, 'POST', `/admin/tracks/${t.id}/luu-r2`);
    assert.equal(r.status, 200, JSON.stringify(r.raw));
    assert.equal(r.data.daCo, false);
    const sau = await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } });
    assert.ok(sau.localPath && !sau.localPath.startsWith('http'), 'localPath = khoá R2');
    assert.equal(sau.audioUrl, null);
    assert.equal(sau.publicId, `https://www.youtube.com/watch?v=${maVideo(3)}`, 'link gốc cất ở publicId');
    const lan2 = await call(admin, 'POST', `/admin/tracks/${t.id}/luu-r2`);
    assert.equal(lan2.status, 200);
    assert.equal(lan2.data.daCo, true, 'bài đã ở R2 ⇒ bỏ qua, không rút lại');
  });

  it('POST /admin/tracks/tu-youtube — chỉ ADMIN; thêm + rút R2 một lượt, gọi lại thì dùng dòng cũ', async () => {
    const body = { videoId: maVideo(4), title: `${tag} từ link`, artist: 'Thử', durationSeconds: 180 };
    await chiAdmin('POST', '/admin/tracks/tu-youtube', body);
    assert.equal(await prisma.musicTrack.count({ where: { title: body.title } }), 0);
    const r = await call(admin, 'POST', '/admin/tracks/tu-youtube', body);
    assert.equal(r.status, 201, JSON.stringify(r.raw));
    assert.equal(r.data.taoMoi, true);
    assert.equal(r.data.daLuuR2, true);
    trackIds.add(Number(r.data.track.id));
    const lan2 = await call(admin, 'POST', '/admin/tracks/tu-youtube', { url: `https://www.youtube.com/watch?v=${maVideo(4)}` });
    assert.equal(lan2.status, 200, 'bài đã có (kể cả đã rút, so qua publicId) ⇒ 200, không thêm bản trùng');
    assert.equal(lan2.data.taoMoi, false);
    assert.equal(Number(lan2.data.track.id), Number(r.data.track.id));
    assert.equal(await prisma.musicTrack.count({ where: { title: body.title } }), 1);
    // luuR2:false ⇒ chỉ thêm
    const r3 = await call(admin, 'POST', '/admin/tracks/tu-youtube', { videoId: maVideo(5), title: `${tag} chỉ thêm`, durationSeconds: 90, luuR2: false });
    assert.equal(r3.status, 201);
    assert.equal(r3.data.daLuuR2, false);
    trackIds.add(Number(r3.data.track.id));
    // link sai ⇒ 400
    assert.equal((await call(admin, 'POST', '/admin/tracks/tu-youtube', { url: 'https://example.com/abc' })).status, 400);
  });

  it('PUT /tracks/:id — chỉ ADMIN (trước 08/12 ai cũng ẩn được bài bằng { active:false })', async () => {
    const t = await baiYouTube(6);
    await chiAdmin('PUT', `/tracks/${t.id}`, { active: false, title: 'bị đổi' });
    const giu = await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } });
    assert.equal(giu.active, true);
    assert.equal(giu.title, `${tag} bài 6`);
    const r = await call(admin, 'PUT', `/tracks/${t.id}`, { title: `${tag} tên mới` });
    assert.equal(r.status, 200, JSON.stringify(r.raw));
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } })).title, `${tag} tên mới`);
  });

  it('DELETE /tracks/:id — chỉ ADMIN; admin xoá (ẩn) được', async () => {
    const t = await baiYouTube(7);
    await chiAdmin('DELETE', `/tracks/${t.id}`);
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } })).active, true);
    const r = await call(admin, 'DELETE', `/tracks/${t.id}`);
    assert.equal(r.status, 200, JSON.stringify(r.raw));
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } })).active, false);
  });

  it('PATCH /tracks/:id/duration — mọi tài khoản đăng nhập, nhưng CHỈ điền khi cột trống', async () => {
    const t = await baiYouTube(8, { durationSeconds: null });
    assert.equal((await call(null, 'PATCH', `/tracks/${t.id}/duration`, { durationSeconds: 245 })).status, 401);
    assert.equal((await call(thuong, 'PATCH', `/tracks/${t.id}/duration`, { durationSeconds: 0 })).status, 400);
    const r = await call(thuong, 'PATCH', `/tracks/${t.id}/duration`, { durationSeconds: 245.4 });
    assert.equal(r.status, 200);
    assert.equal(r.data.capNhat, true);
    // Đã có số ⇒ không ai ghi đè được, kể cả admin.
    const r2 = await call(admin, 'PATCH', `/tracks/${t.id}/duration`, { durationSeconds: 999 });
    assert.equal(r2.status, 200);
    assert.equal(r2.data.capNhat, false);
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: t.id } })).durationSeconds, 245);
  });

  it('không gọi mạng nào ngoài YouTube API / ảnh bìa giả', () => {
    assert.deepEqual([...new Set(daGoiNgoai)].filter((h) => h !== 'www.googleapis.com' && h !== 'i.ytimg.com'), []);
  });
});
