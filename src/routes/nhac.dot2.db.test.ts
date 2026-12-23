/**
 * Trang nhạc đợt 2 (22/12/2026) — HTTP thật trên Postgres, mạng ngoài giả hoàn toàn. Không có CSDL ⇒ tự bỏ qua.
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.YOUTUBE_API_KEY = 'khoa-gia';
for (const k of ['OPENVERSE_CLIENT_ID', 'OPENVERSE_CLIENT_SECRET', 'NGUON_MO_USER_AGENT']) delete process.env[k];
const that = globalThis.fetch;
const TIENG = Buffer.from(Array.from({ length: 3000 }, (_, i) => i % 250));
const UUID = '11111111-2222-3333-4444-555555555555';
const goiNgoai: Array<{ url: string; h: Headers }> = [];
let soLanTimYT = 0;
globalThis.fetch = (async (vao: RequestInfo | URL, init?: RequestInit) => {
  const u = new URL(String(vao instanceof Request ? vao.url : vao));
  if (u.hostname === '127.0.0.1') return that(vao, init);
  const h = new Headers(init?.headers); goiNgoai.push({ url: u.href, h });
  const j = (o: unknown) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
  const mo = { id: UUID, title: 'Rain &amp; Thunder', creator: 'Ana', license: 'cc0', license_version: '1.0', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/', foreign_landing_url: 'https://freesound.org/1', source: 'freesound', url: 'https://cdn.freesound.org/x.mp3', duration: 90000 };
  if (u.hostname === 'api.openverse.org') return j(u.pathname === '/v1/audio/' ? { results: [mo, { ...mo, id: UUID.replace('1', '2'), title: 'NC', license: 'by-nc' }] } : mo);
  if (u.hostname === 'commons.wikimedia.org') return new Response('nghỉ', { status: 429, headers: { 'retry-after': '120' } });
  if (u.hostname === 'ccmixter.org') return new Response('hỏng', { status: 500 });
  if (u.href === 'https://cdn.freesound.org/x.mp3') return new Response(null, { status: 302, headers: { location: 'https://cdn2.freesound.org/y.mp3' } });
  if (u.href === 'https://cdn2.freesound.org/y.mp3') {
    const r = h.get('range');
    const m = /bytes=(\d+)-(\d*)/.exec(r ?? '');
    if (!m) return new Response(TIENG, { headers: { 'content-type': 'audio/mpeg', 'content-length': String(TIENG.length) } });
    const d = +m[1]!, c = m[2] ? +m[2] : TIENG.length - 1; const b = TIENG.subarray(d, c + 1);
    return new Response(b, { status: 206, headers: { 'content-type': 'audio/mpeg', 'content-length': String(b.length), 'content-range': `bytes ${d}-${c}/${TIENG.length}` } });
  }
  if (u.pathname === '/youtube/v3/search') { soLanTimYT += 1; if (/khongco/.test(u.searchParams.get('q') ?? '')) return j({ items: [] }); return j({ items: [{ id: { videoId: 'ccccccccccc' } }, { id: { videoId: 'ddddddddddd' } }] }); }
  if (u.pathname === '/youtube/v3/videos') return j({ items: [
    { id: 'ddddddddddd', snippet: { title: 'Bài khác hẳn', channelTitle: 'Z' }, contentDetails: { duration: 'PT9M' } },
    { id: 'ccccccccccc', snippet: { title: 'Trống Vắng - Người Hát', channelTitle: 'Người Hát' }, contentDetails: { duration: 'PT3M20S' } }] });
  throw new Error(`test: chặn gọi mạng ${u.href}`);
}) as typeof fetch;

const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { closeRedis } = await import('../config/redis.js');
const { errorHandler } = await import('../middleware/errorHandler.js');
const { getStorageProvider } = await import('../storage/StorageProvider.js');
const { __datMucChoTest } = await import('../services/musicAccess.service.js');

const RUN = await (async () => {
  if (!process.env.DATABASE_URL) return false;
  try { await Promise.race([prisma.$queryRaw`SELECT 1 FROM "music_positions" LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('x')), 4000))]); return true; } catch { return false; }
})();
const tag = `d2${Date.now().toString(36)}`;
type U = { id: number; token: string } | null;

describe('trang nhạc đợt 2', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = ''; let server: import('node:http').Server;
  let thuong: U; let pro: U; let admin: U; const ids: number[] = []; const bai: Record<string, number> = {};
  const taoNguoi = async (ten: string, d: Record<string, unknown> = {}, laAdmin = false): Promise<U> => {
    const u = await prisma.user.create({ data: { username: `${tag}_${ten}`, email: `${tag}_${ten}@example.invalid`, ...d } }); ids.push(u.id);
    if (laAdmin) { const r = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } }); await prisma.userRole.create({ data: { userId: u.id, roleId: r.id } }); }
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: laAdmin ? ['ADMIN'] : [], roleVersion: v, mfaAt: Math.floor(Date.now() / 1000) }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const goi = async (u: U, p: string, method = 'GET', body?: unknown, h: Record<string, string> = {}) => {
    const r = await fetch(p.startsWith('http') ? p.replace(/^https?:\/\/[^/]+/, base) : `${base}/api/v1/music${p}`, { method, headers: { 'Content-Type': 'application/json', ...(u ? { Authorization: `Bearer ${u.token}` } : {}), ...h }, body: body === undefined ? undefined : JSON.stringify(body) });
    const buf = Buffer.from(await r.arrayBuffer()); let json: any = null; try { json = JSON.parse(buf.toString()); } catch { /* tiếng */ }
    return { status: r.status, h: r.headers, buf, chu: buf.toString(), data: json?.data, code: json?.code ?? json?.error?.code };
  };

  before(async () => {
    const { default: mount } = await import('./music.mount.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/music', mount); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    __datMucChoTest('PRO');
    thuong = await taoNguoi('thuong'); pro = await taoNguoi('pro', { isPro: true }); admin = await taoNguoi('admin', {}, true);
    const tep = async (k: string) => (await getStorageProvider().put(`nhac-rieng/u${admin!.id}/${tag}${k}.mp3`, TIENG, 'audio/mpeg')).key;
    const tao = async (k: string, d: Record<string, unknown>) => { bai[k] = (await prisma.musicTrack.create({ data: { title: `${tag} ${k}`, artist: 'Người Hát', ...d } })).id; };
    await tao('nguoiKhac', { localPath: await tep('a'), publicId: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', lufs: -8 });
    await tao('coQuyen', { localPath: await tep('b'), coQuyenPhat: true, nguonQuyen: 'tự làm', tamTrang: 'lofi,ngu' });
    await tao('trong', { title: 'Trống Vắng', localPath: await tep('c'), durationSeconds: 200 });
    await tao('cuaPro', { localPath: await tep('d'), nguoiThemId: pro!.id });
  });
  after(async () => {
    server?.close(); __datMucChoTest(null);
    await prisma.musicTrack.deleteMany({ where: { OR: [{ id: { in: Object.values(bai) } }, { maNguon: `openverse:${UUID}` }] } });
    await prisma.userRole.deleteMany({ where: { userId: { in: ids } } }); await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect().catch(() => {}); await closeRedis().catch(() => {}); globalThis.fetch = that;
  });

  it('mỗi người một đường nghe; tệp của bài người khác không phát được cho Pro dù có vé', async () => {
    const lay = async (u: U) => Object.fromEntries(((await goi(u, `/tracks?size=100`)).data as any[]).map((t) => [t.id, t]));
    const p = await lay(pro); const a = await lay(admin);
    assert.equal(p[bai.nguoiKhac!].cachNghe, 'youtube'); assert.equal(p[bai.nguoiKhac!].audioUrl, 'https://www.youtube.com/watch?v=aaaaaaaaaaa');
    assert.equal(p[bai.nguoiKhac!].lufs, -8);
    assert.equal(p[bai.coQuyen!].cachNghe, 'tep'); assert.equal(p[bai.cuaPro!].cachNghe, 'tep');
    assert.equal(p[bai.trong!].cachNghe, 'can-tim'); assert.equal(p[bai.trong!].audioUrl, null);
    assert.equal(p[bai.coQuyen!].nguonQuyen, undefined, 'ghi chú quyền chỉ quản trị thấy');
    for (const k of Object.keys(bai)) assert.equal(a[bai[k]!].cachNghe, 'tep', k);
    const ve = (await goi(pro, '/ve')).data.ve;
    const r = await goi(null, `/stream/${bai.nguoiKhac}?ve=${ve}`); assert.equal(r.status, 403); assert.equal(r.code, 'NGHE_QUA_YOUTUBE');
    assert.equal((await goi(null, `/stream/${bai.trong}?ve=${ve}`)).status, 403);
    assert.equal((await goi(null, `/stream/${bai.coQuyen}?ve=${ve}`)).status, 200);
    assert.equal((await goi(admin, `/stream/${bai.nguoiKhac}`)).status, 200);
  });

  it('nhạc lúc học: khách nghe được ở mức "chỉ mình tôi"; phải có quyền phát mới bật được', async () => {
    assert.equal((await goi(admin, `/admin/tracks/${bai.nguoiKhac}/thong-tin`, 'PATCH', { hocBai: true })).data.hocBai, false, 'chưa có quyền phát thì cờ không ăn');
    assert.equal((await goi(admin, `/admin/tracks/${bai.coQuyen}/thong-tin`, 'PATCH', { hocBai: true })).data.hocBai, true);
    __datMucChoTest('ADMIN_ONLY');
    const r = await goi(null, '/hoc-bai'); assert.equal(r.status, 200);
    const t = (r.data as any[]).find((x) => x.id === bai.coQuyen); assert.ok(t);
    assert.ok(!(r.data as any[]).some((x) => x.id === bai.nguoiKhac)); assert.ok(!r.chu.includes('nhac-rieng'));
    assert.equal((await goi(null, t.linkNghe)).buf.length, TIENG.length);
    assert.equal((await goi(null, `/stream/${bai.nguoiKhac}`)).status, 401);
    await goi(admin, `/admin/tracks/${bai.coQuyen}/thong-tin`, 'PATCH', { hocBai: false });
    assert.equal((await goi(null, `/stream/${bai.coQuyen}`)).status, 401);
    __datMucChoTest('PRO');
  });

  it('sửa thông tin: chỉ quản trị; bật quyền phát phải ghi nguồn', async () => {
    assert.equal((await goi(pro, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { title: 'x' })).status, 403);
    assert.equal((await goi(admin, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { coQuyenPhat: true })).code, 'THIEU_NGUON_QUYEN');
    assert.equal((await goi(admin, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { title: '  ' })).status, 400);
    assert.equal((await goi(admin, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { tamTrang: ['la'] })).status, 400);
    const r = await goi(admin, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { artist: 'A &amp; B', tamTrang: ['ngu', 'ngu'] });
    assert.equal(r.data.artist, 'A & B'); assert.equal(r.data.tamTrang, 'ngu');
    await goi(admin, `/admin/tracks/${bai.trong}/thong-tin`, 'PATCH', { artist: 'Người Hát', tamTrang: [] });
  });

  it('vị trí theo từng bài và hàng đợi theo tài khoản', async () => {
    await goi(pro, '/vi-tri', 'PUT', { trackId: bai.coQuyen, giay: 42.5 });
    assert.deepEqual((await goi(pro, '/vi-tri')).data, { [bai.coQuyen!]: 42.5 });
    assert.deepEqual((await goi(admin, '/vi-tri')).data, {}, 'không lẫn người');
    await goi(pro, '/vi-tri', 'PUT', { trackId: bai.coQuyen, giay: 0 }); assert.deepEqual((await goi(pro, '/vi-tri')).data, {});
    assert.equal((await goi(pro, '/vi-tri', 'PUT', { trackId: 999999999, giay: 9 })).status, 404);
    assert.equal((await goi(pro, '/vi-tri', 'PUT', { trackId: bai.coQuyen, giay: -1 })).status, 400);
    const dat = (ds: number[]) => goi(pro, '/queue/dat', 'PUT', { trackIds: ds });
    const doc = async () => ((await goi(pro, '/queue')).data as any[]).map((x) => x.trackId);
    await dat([bai.trong!, bai.coQuyen!, 999999999, bai.trong!]); assert.deepEqual(await doc(), [bai.trong, bai.coQuyen]);
    await dat([bai.coQuyen!, bai.trong!]); assert.deepEqual(await doc(), [bai.coQuyen, bai.trong]);
    await dat([]); assert.deepEqual(await doc(), []);
  });

  it('nhạc mở: lọc giấy phép, một nguồn hỏng vẫn ra, không gửi gì về người dùng, tua được, lưu một bản', async () => {
    goiNgoai.length = 0;
    const r = await goi(pro, '/nguon-mo/tim?q=rain'); assert.equal(r.status, 200, r.chu);
    assert.deepEqual((r.data as any[]).map((b) => b.title), ['Rain & Thunder']);
    const b = r.data[0]; assert.equal(b.url, undefined); assert.equal(b.giayPhep, 'CC0 1.0'); assert.equal(b.trackId, null);
    assert.ok(!r.chu.includes('cdn.freesound.org'));
    const p = await goi(null, b.linkNghe, 'GET', undefined, { Range: 'bytes=100-199' });
    assert.equal(p.status, 206); assert.equal(p.h.get('content-range'), `bytes 100-199/${TIENG.length}`); assert.deepEqual(p.buf, TIENG.subarray(100, 200));
    assert.equal((await goi(null, b.linkNghe.replace(/ve=.*/, 've=x'))).status, 401);
    const l = await goi(pro, '/nguon-mo/luu', 'POST', { ma: b.ma }); assert.equal(l.status, 201, l.chu);
    assert.equal(l.data.title, 'Rain & Thunder'); assert.equal(l.data.cachNghe, 'tep'); assert.equal(l.data.localPath, null);
    assert.equal((await goi(null, l.data.audioUrl)).buf.length, TIENG.length);
    const l2 = await goi(admin, '/nguon-mo/luu', 'POST', { ma: b.ma }); assert.equal(l2.status, 200); assert.equal(l2.data.id, l.data.id);
    assert.equal((await goi(pro, '/nguon-mo/tim?q=rain')).data[0].trackId, l.data.id);
    for (const g of goiNgoai) { assert.equal(g.h.get('user-agent'), 'music-search/1.0'); assert.ok(!g.h.get('cookie') && !g.h.get('x-forwarded-for') && !g.h.get('authorization')); }
    assert.equal((await goi(thuong, '/nguon-mo/tim?q=rain')).status, 403);
    await goi(pro, '/nguon-mo/tim?q=khac');
    assert.equal(goiNgoai.filter((g) => g.url.includes('wikimedia')).length, 1, 'nguồn báo hết lượt thì thôi gọi, không gõ cửa tiếp');
  });

  it('theo tâm trạng: bài có gắn thẻ + nhạc mở', async () => {
    const r = await goi(pro, '/tam-trang/lofi'); assert.equal(r.status, 200, r.chu);
    const cua = Object.values(bai); assert.deepEqual((r.data.thuVien as any[]).map((t) => t.id).filter((id) => cua.includes(id)), [bai.coQuyen]); assert.ok(r.data.nhacMo.length);
    assert.equal((await goi(pro, '/tam-trang/la')).status, 404);
  });

  it('bài nguồn mở chỉ nằm ở Không gian: không trong thư viện, số đếm, tâm trạng, lịch sử, nghe nhiều', async () => {
    const id = (await prisma.musicTrack.create({ data: { title: `${tag} mưa đêm`, artist: 'Ana', localPath: (await getStorageProvider().put(`nhac-rieng/u${admin!.id}/${tag}mo.mp3`, TIENG, 'audio/mpeg')).key, maNguon: `openverse:${tag}`, coQuyenPhat: true, giayPhep: 'CC0', tamTrang: 'mua,ngu' } })).id; bai.mo = id;
    const ds = async (q: string) => { const r = await goi(pro, `/tracks?size=100&keyword=${tag}${q}`); return { ids: (r.data as any[]).map((t) => t.id), tong: JSON.parse(r.chu).pagination.total as number, r }; };
    const thuongDs = await ds(''); assert.ok(!thuongDs.ids.includes(id)); assert.equal(thuongDs.tong, thuongDs.ids.length); assert.ok(thuongDs.ids.includes(bai.coQuyen!));
    assert.ok(!(await ds('&category=REMIX')).ids.includes(id));
    const kg = await ds('&category=KHONG_GIAN'); assert.deepEqual(kg.ids, [id]); assert.equal(kg.r.data[0].category, 'KHONG_GIAN'); assert.equal(kg.r.data[0].cachNghe, 'tep'); assert.ok(!kg.r.chu.includes('maNguon'));
    assert.equal((await goi(pro, `/tracks/${id}`)).data.category, 'KHONG_GIAN', 'mở thẳng vẫn nghe được');
    assert.ok(!((await goi(pro, '/tam-trang/ngu')).data.thuVien as any[]).some((t) => t.id === id));
    for (const t of [id, bai.coQuyen!]) assert.ok((await goi(pro, '/history', 'POST', { trackId: t })).status < 300);
    const ls = (await goi(pro, '/history')).chu; assert.ok(ls.includes(`${tag} coQuyen`)); assert.ok(!ls.includes('mưa đêm'));
    assert.ok(((await goi(admin, `/admin/tracks?size=100&keyword=${tag}`)).data as any[]).some((t) => t.id === id), 'quản trị vẫn thấy để sửa');
    const pl = (await goi(pro, '/playlists', 'POST', { name: `${tag} của mình` })).data.id;
    assert.ok((await goi(pro, `/playlists/${pl}/tracks`, 'POST', { trackId: id })).status < 300);
    assert.ok((await goi(pro, `/playlists/${pl}`)).chu.includes('mưa đêm'), 'đã nằm trong playlist thì giữ');
    await prisma.musicPlaylist.delete({ where: { id: pl } });
  });

  it('gợi ý YouTube: không tự gán, mỗi bài tìm một lần, chủ máy duyệt mới ghi', async () => {
    const xem = async () => ((await goi(admin, '/admin/goi-y-youtube')).data as any[]).find((t) => t.id === bai.trong);
    const t = await goi(pro, `/tracks/${bai.trong}/ban-youtube`); assert.equal(t.data.videoId, 'ccccccccccc', t.chu);
    await goi(pro, `/tracks/${bai.trong}/ban-youtube`); assert.equal(soLanTimYT, 1);
    assert.equal((await prisma.musicTrack.findUniqueOrThrow({ where: { id: bai.trong! } })).publicId, null, 'nghe tạm không được ghi vào bài');
    const g = (await xem()).goiY; assert.equal(g[0].videoId, 'ccccccccccc');
    assert.equal((await goi(pro, `/admin/goi-y-youtube/${g[0].id}`, 'POST', { duyet: true })).status, 403);
    await goi(admin, `/admin/goi-y-youtube/${g[1].id}`, 'POST', { duyet: false }); assert.equal((await xem()).goiY.length, 1);
    await goi(admin, `/admin/goi-y-youtube/${g[0].id}`, 'POST', { duyet: true }); assert.equal(await xem(), undefined);
    const sau = (await goi(pro, `/tracks/${bai.trong}`)).data; assert.equal(sau.cachNghe, 'youtube'); assert.match(sau.audioUrl, /ccccccccccc/);
  });

  it('gợi ý YouTube: tìm không ra thì nhớ luôn, bấm dồn chỉ tốn một lượt, đổi tên bài thì tìm lại, mỗi người 10 lượt', async () => {
    const tao = async (n: number) => { const t = await prisma.musicTrack.create({ data: { title: `khongco ${tag} ${n}`, artist: 'A', localPath: `nhac-rieng/${tag}/${n}.mp3` } }); bai[`kc${n}`] = t.id; return t.id; };
    const a = await tao(0); soLanTimYT = 0;
    const d = await Promise.all(Array.from({ length: 5 }, () => goi(pro, `/tracks/${a}/ban-youtube`))); assert.deepEqual(d.map((x) => [x.status, x.data]), Array(5).fill([200, null]));
    await goi(admin, `/tracks/${a}/ban-youtube`); assert.equal(soLanTimYT, 1, 'đã biết là không có thì không hỏi lại');
    const c = (await goi(admin, '/admin/goi-y-youtube')).data.find((t: any) => t.id === a); assert.deepEqual(c.goiY, [], 'dòng đánh dấu không hiện ở trang quản trị');
    await goi(admin, `/admin/tracks/${a}/thong-tin`, 'PATCH', { title: `khongco ${tag} moi` }); await goi(admin, `/tracks/${a}/ban-youtube`); assert.equal(soLanTimYT, 2);
    const ma: number[] = []; for (let i = 1; i <= 10; i++) ma.push((await goi(pro, `/tracks/${await tao(i)}/ban-youtube`)).status);
    assert.equal(ma.filter((x) => x === 429).length, 2, 'hai lượt đã dùng cho bài trước'); assert.equal((await goi(admin, `/tracks/${bai.kc10}/ban-youtube`)).status, 200, 'người khác không bị vạ lây');
  });

  it('lưu nhạc mở: mã rác bị chặn trước, không tốn lượt tải', async () => {
    goiNgoai.length = 0; assert.equal((await goi(pro, '/nguon-mo/luu', 'POST', { ma: 'la:1' })).status, 400); assert.equal(goiNgoai.length, 0);
  });
});
