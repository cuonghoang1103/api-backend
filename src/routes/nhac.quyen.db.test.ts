/**
 * CỔNG TRANG NHẠC (MUS-14, 22/12/2026) — qua HTTP thật trên Postgres. Không có CSDL ⇒ tự bỏ qua.
 *   DATABASE_URL=… npx tsx --test src/routes/nhac.quyen.db.test.ts
 *
 * Bốn loại người (khách · thành viên · Pro · quản trị) × ba mức cài đặt, cho MỌI tuyến đọc của trang nhạc; và không thân
 * trả lời nào được chứa khoá R2 / link kho công khai. R2: kho giả trong RAM (storageSandbox tự bật khi test).
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { closeRedis } = await import('../config/redis.js');
const { errorHandler } = await import('../middleware/errorHandler.js');
const { getStorageProvider } = await import('../storage/StorageProvider.js');
const { __datMucChoTest, getMusicAccessMode } = await import('../services/musicAccess.service.js');
const { taoVe, xoaSoVeChoTest } = await import('../services/nhac/veNghe.js');

const RUN = await (async () => {
  if (!process.env.DATABASE_URL) return false;
  try {
    await Promise.race([prisma.$queryRaw`SELECT 1 FROM "music_tracks" LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]);
    return true;
  } catch { return false; }
})();

const tag = `nq${Date.now().toString(36)}`;
const TEP = Buffer.from(Array.from({ length: 5000 }, (_, i) => i % 251));
type U = { id: number; token: string } | null;

describe('cổng trang nhạc — 4 loại người × 3 mức', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = ''; let server: import('node:http').Server;
  const U: Record<'khach' | 'thuong' | 'pro' | 'proHet' | 'duocCap' | 'admin', U> = { khach: null, thuong: null, pro: null, proHet: null, duocCap: null, admin: null };
  let bai = 0; let baiYT = 0; let khoa = ''; let songThuVien = 0; let songRieng = 0; let playlist = 0; let postId = 0;
  const ids: number[] = [];

  async function taoNguoi(ten: string, d: Record<string, unknown> = {}, admin = false): Promise<U> {
    const u = await prisma.user.create({ data: { username: `${tag}_${ten}`, email: `${tag}_${ten}@example.invalid`, ...d } });
    ids.push(u.id);
    if (admin) {
      const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
      await prisma.userRole.create({ data: { userId: u.id, roleId: role.id } });
    }
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: admin ? ['ADMIN'] : [], roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  }
  const goi = async (u: U, p: string, init: RequestInit & { headers?: Record<string, string> } = {}) => {
    const r = await fetch(p.startsWith('http') ? p.replace(/^https?:\/\/[^/]+/, base) : `${base}/api/v1${p}`, {
      ...init, headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(u ? { Authorization: `Bearer ${u.token}` } : {}), ...init.headers },
    });
    const buf = Buffer.from(await r.arrayBuffer());
    let json: any = null; try { json = JSON.parse(buf.toString()); } catch { /* tệp tiếng */ }
    return { status: r.status, h: r.headers, buf, chu: buf.toString('latin1'), json, data: json?.data };
  };

  before(async () => {
    const { default: mount } = await import('./music.mount.js');
    const { songRoutes } = await import('./songs.routes.js');
    const { getPostById, getFeed } = await import('../services/social.service.js');
    const app = express();
    app.set('trust proxy', true);
    app.use(express.json());
    app.use('/api/v1/music', mount);
    app.use('/api/v1/songs', songRoutes);
    app.get('/thu/bai/:id/:u', (q, r, n) => { getPostById(Number(q.params.id), Number(q.params.u) || undefined).then((d) => r.json({ data: d })).catch(n); });
    app.get('/thu/feed/:u', (q, r, n) => { getFeed({ currentUserId: Number(q.params.u) || undefined }).then((d) => r.json({ data: d.data })).catch(n); });
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
        U.thuong = await taoNguoi('thuong');
    U.pro = await taoNguoi('pro', { isPro: true });
    U.proHet = await taoNguoi('prohet', { isPro: true, proExpiresAt: new Date(Date.now() - 1000) });
    U.duocCap = await taoNguoi('duoccap', { musicAccess: true });
    U.admin = await taoNguoi('admin', {}, true);

    // CSDL test dựng từ migration mang CẢ cột cũ snake_case của `songs` (schema.prisma khai camelCase) ⇒ bỏ NOT NULL cột thừa.
    const cot = await prisma.$queryRaw<Array<{ c: string }>>`SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'songs' AND is_nullable = 'NO' AND column_default IS NULL`;
    const that = new Set(['id', 'title', 'artist', 'audioUrl', 'duration_sec', 'uploaded_by_id', 'created_at', 'updated_at']);
    if (cot.some((x) => x.c === 'audioUrl')) for (const { c } of cot) if (!that.has(c)) await prisma.$executeRawUnsafe(`ALTER TABLE songs ALTER COLUMN "${c.replace(/"/g, '')}" DROP NOT NULL`);

    khoa = `audio/songs/u${U.admin!.id}/${tag}.mp3`;
    const luu = await getStorageProvider().put(khoa, TEP, 'audio/mpeg');
    bai = (await prisma.musicTrack.create({ data: { title: `${tag} bí mật`, artist: 'Ca sĩ kín', localPath: khoa, publicId: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', coQuyenPhat: true, nguonQuyen: 'tự làm' } })).id;
    baiYT = (await prisma.musicTrack.create({ data: { title: `${tag} yt`, artist: 'X', audioUrl: 'https://www.youtube.com/watch?v=bbbbbbbbbbb' } })).id;
    const rieng = await getStorageProvider().put(`audio/songs/${tag}-rieng.mp3`, TEP, 'audio/mpeg');
    songThuVien = (await prisma.song.create({ data: { title: `${tag} bí mật`, artist: 'Ca sĩ kín', audioUrl: luu.url, durationSec: 9, uploadedById: U.admin!.id } })).id;
    songRieng = (await prisma.song.create({ data: { title: `${tag} riêng bảng tin`, artist: 'Y', audioUrl: rieng.url, durationSec: 9, uploadedById: U.admin!.id } })).id;
    playlist = (await prisma.musicPlaylist.create({ data: { name: `${tag} pl`, userId: U.pro!.id, isPublic: true, tracks: { create: { trackId: bai } } } })).id;
    await prisma.musicLyrics.create({ data: { trackId: bai, format: 'plain', plain: 'lời kín' } });
    postId = (await prisma.socialPost.create({ data: { authorId: U.admin!.id, content: tag, visibility: 'PUBLIC', postMusic: { create: { songId: songThuVien } } } as never })).id;
  });
  after(async () => {
    server?.close();
    __datMucChoTest(null);
    await prisma.socialPost.deleteMany({ where: { authorId: { in: ids } } });
    await prisma.song.deleteMany({ where: { id: { in: [songThuVien, songRieng] } } });
    await prisma.musicTrack.deleteMany({ where: { title: { startsWith: tag } } });
    await prisma.userRole.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect().catch(() => {});
    await closeRedis().catch(() => {});
  });

  const DOC = () => [`/music/tracks?size=100&keyword=${tag}`, `/music/tracks/${bai}`, `/music/tracks/${bai}/lyrics`, '/music/playlists', `/music/playlists/${playlist}`, '/music/ve', '/music/tam-trang'];
  const DOC_DANG_NHAP = ['/music/history', '/music/queue', '/music/likes', '/music/likes/ids', '/music/play-counts'];
  const loKhoa = (s: string) => s.includes(khoa) || s.includes(`${tag}.mp3`) || (config.r2.publicUrl && s.includes(config.r2.publicUrl));

  // Hàng = mức cài đặt; ô = được nghe hay không. Hết hạn Pro = thành viên thường; người được cấp riêng vào ở mọi mức.
  const BANG = {
    EVERYONE: { khach: true, thuong: true, pro: true, proHet: true, duocCap: true, admin: true },
    PRO: { khach: false, thuong: false, pro: true, proHet: false, duocCap: true, admin: true },
    ADMIN_ONLY: { khach: false, thuong: false, pro: false, proHet: false, duocCap: true, admin: true },
  } as const;

  for (const [muc, hang] of Object.entries(BANG) as Array<[keyof typeof BANG, (typeof BANG)[keyof typeof BANG]]>) {
    it(`mức ${muc}`, async () => {
      __datMucChoTest(muc);
      for (const [ten, duoc] of Object.entries(hang) as Array<[keyof typeof U, boolean]>) {
        const u = U[ten];
        const chan = u ? 403 : 401;
        assert.equal((await goi(u, '/music/access')).data.hasAccess, duoc, `${muc}/${ten} access`);
        for (const p of [...DOC(), ...(u ? DOC_DANG_NHAP : [])]) {
          const r = await goi(u, p);
          assert.equal(r.status, duoc ? 200 : chan, `${muc}/${ten} ${p} → ${r.chu.slice(0, 200)}`);
          if (ten !== 'admin') assert.ok(!loKhoa(r.chu), `${muc}/${ten} ${p} lộ khoá kho`);
          if (!duoc) assert.ok(!r.chu.includes('bí mật') && !r.chu.includes(Buffer.from('bí mật').toString('latin1')), `${muc}/${ten} ${p} lộ tên bài`);
        }
        // Phát: không vé · vé của chính người đó (vé cấp lúc còn quyền cũng vô dụng khi đã mất quyền).
        assert.equal((await goi(u, `/music/stream/${bai}`)).status, duoc ? 200 : chan, `${muc}/${ten} stream`);
        assert.equal((await goi(null, `/music/stream/${bai}?ve=${taoVe(u?.id ?? null)}`)).status, duoc ? 200 : chan, `${muc}/${ten} stream có vé`);
        // Bài viết gắn nhạc thư viện: khoá = không tên, không bìa, không link.
        const b = (await goi(null, `${base}/thu/bai/${postId}/${u?.id ?? 0}`)).data.musicTrack;
        if (duoc) { assert.equal(b.title, `${tag} bí mật`); assert.match(b.audioUrl, new RegExp(`/songs/${songThuVien}/phat\\?ve=`)); }
        else { assert.equal(b.khoa, true); assert.equal(b.audioUrl, null); assert.equal(b.coverImage, null); assert.ok(!b.title.includes(tag)); }
        if (u) {
          const ds = (await goi(u, `/songs?q=${tag}`)).data.items as Array<{ id: number; audioUrl: string }>;
          assert.deepEqual(ds.map((x) => x.id).sort(), (duoc ? [songThuVien, songRieng] : [songRieng]).sort(), `${muc}/${ten} /songs`);
          assert.equal((await goi(u, '/songs/from-music-track', { method: 'POST', body: JSON.stringify({ musicTrackId: bai }) })).status, duoc ? 200 : 403);
        }
      }
    });
  }

  it('mức SPECIFIC đã lưu từ trước được đọc thành PRO; mức lạ rơi về ADMIN_ONLY', async () => {
    __datMucChoTest(null);
    const cu = await prisma.appSetting.findUnique({ where: { key: 'music_access_mode' } });
    const dat = (value: string) => prisma.appSetting.upsert({ where: { key: 'music_access_mode' }, update: { value }, create: { key: 'music_access_mode', value } });
    await dat('SPECIFIC'); assert.equal(await getMusicAccessMode(), 'PRO');
    await dat('LINH_TINH'); assert.equal(await getMusicAccessMode(), 'ADMIN_ONLY');
    if (cu) await dat(cu.value ?? "ADMIN_ONLY"); else await prisma.appSetting.delete({ where: { key: 'music_access_mode' } });
  });

  it('danh sách: người nghe nhận link phát có vé, chỉ quản trị thấy khoá tệp', async () => {
    __datMucChoTest('PRO');
    const lay = async (u: U) => ((await goi(u, `/music/tracks?size=100&keyword=${tag}`)).data as any[]).find((t) => t.id === bai);
    const p = await lay(U.pro);
    assert.equal(p.localPath, null);
    assert.match(p.audioUrl, new RegExp(`/api/v1/music/stream/${bai}\\?ve=`));
    assert.equal((await goi(null, p.audioUrl)).buf.length, TEP.length, 'link trong danh sách phát được ngay, không cần đăng nhập kèm');
    assert.equal((await lay(U.admin)).localPath, khoa);
    const r = await goi(U.pro, `/music/tracks?size=100`);
    assert.match(r.h.get('cache-control') ?? '', /private/);
  });

  it('tua bằng Range: đúng byte, đúng Content-Range', async () => {
    const ve = (await goi(U.pro, '/music/ve')).data.ve;
    const r = await goi(null, `/music/stream/${bai}?ve=${ve}`, { headers: { Range: 'bytes=1000-1099' } });
    assert.equal(r.status, 206);
    assert.equal(r.h.get('content-range'), `bytes 1000-1099/${TEP.length}`);
    assert.deepEqual(r.buf, TEP.subarray(1000, 1100));
    const cuoi = await goi(null, `/music/stream/${bai}?ve=${ve}`, { headers: { Range: 'bytes=4990-' } });
    assert.equal(cuoi.h.get('content-range'), `bytes 4990-4999/${TEP.length}`);
    assert.deepEqual(cuoi.buf, TEP.subarray(4990));
  });

  it('vé hỏng / hết hạn ⇒ 401 có mã để trình phát xin lại', async () => {
    xoaSoVeChoTest();
    const het = await goi(null, `/music/stream/${bai}?ve=${taoVe(U.pro!.id, 'n', -5)}`);
    assert.equal(het.status, 401); assert.equal(het.json.code ?? het.json.error?.code, 'VE_HET_HAN');
    const sai = await goi(U.admin, `/music/stream/${bai}?ve=abc`);
    assert.equal(sai.status, 401); assert.equal(sai.json.code ?? sai.json.error?.code, 'VE_SAI');
  });

  it('hết hạn Pro giữa chừng: vé còn hạn cũng dừng, playlist giữ nguyên', async () => {
    const ve = (await goi(U.pro, '/music/ve')).data.ve;
    await prisma.user.update({ where: { id: U.pro!.id }, data: { proExpiresAt: new Date(Date.now() - 1000) } });
    assert.equal((await goi(null, `/music/stream/${bai}?ve=${ve}`)).status, 403);
    assert.equal(await prisma.musicPlaylist.count({ where: { id: playlist } }), 1);
    await prisma.user.update({ where: { id: U.pro!.id }, data: { proExpiresAt: null } });
    assert.equal((await goi(U.pro, `/music/playlists/${playlist}`)).data.tracks.length, 1);
  });

  it('bài YouTube không phát qua máy chủ; tải YouTube về chỉ quản trị', async () => {
    assert.equal((await goi(U.pro, `/music/stream/${baiYT}`)).status, 400);
    for (const u of [U.pro, U.duocCap]) assert.equal((await goi(u, `/music/tracks/${baiYT}/download-audio`, { method: 'POST' })).status, 403);
  });

  it('không sửa được playlist của người khác', async () => {
    __datMucChoTest('EVERYONE');
    const r = await goi(U.thuong, `/music/playlists/${playlist}/tracks`, { method: 'POST', body: JSON.stringify({ trackId: baiYT }) });
    assert.equal(r.status, 403);
    assert.equal((await goi(U.thuong, `/music/playlists/${playlist}/tracks/${bai}`, { method: 'DELETE' })).status, 403);
    assert.equal((await goi(U.pro, `/music/playlists/${playlist}/tracks`, { method: 'POST', body: JSON.stringify({ trackId: baiYT }) })).status, 201);
  });

  it('app desktop cũ: link không vé chỉ phát đúng bài vừa được cấp, đúng IP, đúng dấu app', async () => {
    __datMucChoTest('PRO');
    xoaSoVeChoTest();
    const app = { origin: 'app://cuongthai', 'x-forwarded-for': '9.9.9.9' };
    const phat = async (id: number, h: Record<string, string>) => (await goi(null, `/music/stream/${id}`, { headers: h })).status;
    assert.equal(await phat(bai, app), 401);
    await goi(U.thuong, `/music/tracks/${bai}`, { headers: app });
    assert.equal(await phat(bai, app), 401, 'người không quyền gọi API không mở cửa cho IP đó');
    await goi(U.pro, `/music/tracks/${bai}`, { headers: app });
    assert.equal(await phat(bai, app), 200);
    assert.equal(await phat(baiYT, app), 401, 'bài khác chưa được cấp link');
    assert.equal(await phat(bai, { ...app, 'x-forwarded-for': '8.8.8.8' }), 401);
    assert.equal(await phat(bai, { 'x-forwarded-for': '9.9.9.9' }), 401);
  });

  it('nhạc riêng của bảng tin: ai cũng nghe được, kể cả khách; vé không mở bài khác', async () => {
    const u = (await goi(null, `/songs/${songRieng}/ve`)).data.audioUrl as string;
    assert.equal((await goi(null, u)).buf.length, TEP.length);
    assert.equal((await goi(null, u.replace(`/songs/${songRieng}/`, `/songs/${songThuVien}/`))).status, 401);
    assert.equal((await goi(null, `/songs/${songThuVien}/ve`)).status, 401);
    assert.equal((await goi(U.thuong, `/songs/${songThuVien}/ve`)).status, 403);
  });

  it('bảng tin: bài thành viên thường thấy bị khoá, Pro thấy đủ', async () => {
    const tim = async (u: U) => ((await goi(null, `${base}/thu/feed/${u?.id ?? 0}`)).data as any[]).find((p) => p.id === postId)?.musicTrack;
    assert.equal((await tim(U.thuong)).khoa, true);
    assert.equal((await tim(U.pro)).title, `${tag} bí mật`);
  });
});
