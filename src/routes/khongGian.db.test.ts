/**
 * /api/v1/khong-gian — ai dùng được gì, hạn mức, người này không thấy của người kia (22/12/2026).
 *   WORK_DB_TEST=1 npx tsx --test src/routes/khongGian.db.test.ts      ⚠️ chỉ chạy trên CSDL test.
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
import { __datMangChoTest } from '../services/linkNgoai/taiAnToan.js';

const tag = `vkg_${randomBytes(3).toString('hex')}`;
const RSS = '<rss><channel><title>Kênh thử</title><item><title>Một</title><enclosure url="https://cdn.example/1.mp3" type="audio/mpeg"/></item></channel></rss>';

describe('Không gian', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  let base = ''; let server: import('node:http').Server; let cheDo: string | null | undefined; const fetchThat = globalThis.fetch;
  const token: Record<string, string> = {}; const uid: Record<string, number> = {};
  const goi = async (method: string, p: string, ai?: string, body?: unknown) => {
    const tep = body instanceof FormData;
    const r = await fetchThat(`${base}/api/v1/khong-gian${p}`, { method, headers: { ...(tep ? {} : { 'Content-Type': 'application/json' }), ...(ai ? { Authorization: `Bearer ${token[ai]}` } : {}) }, body: body === undefined ? undefined : tep ? body as FormData : JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { data?: any; code?: string };
    return { status: r.status, data: j.data, code: j.code };
  };

  const datCheDo = (value: string) => prisma.appSetting.upsert({ where: { key: 'music_access_mode' }, create: { key: 'music_access_mode', value }, update: { value } });

  before(async () => {
    cheDo = (await prisma.appSetting.findUnique({ where: { key: 'music_access_mode' } }))?.value;
    await datCheDo('PRO');
    const app = express();
    app.use(express.json());
    app.use('/api/v1/khong-gian', (await import('./khongGian.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const n of ['thuong', 'pro', 'pro2']) {
      const u = await prisma.user.create({ data: { username: `${tag}_${n}`, email: `${tag}-${n}@example.com`, password: 'x', isPro: n !== 'thuong' } });
      uid[n] = u.id;
      token[n] = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: 0 }, config.jwtSecret);
    }
  });
  after(async () => {
    __datMangChoTest(null);
    await prisma.user.deleteMany({ where: { id: { in: Object.values(uid) } } });
    await prisma.appSetting.deleteMany({ where: { key: 'music_access_mode' } });
    if (cheDo !== undefined) await prisma.appSetting.create({ data: { key: 'music_access_mode', value: cheDo } });
    server?.close();
    await prisma.$disconnect();
  });

  it('khách: 401; tài khoản thường lưu và đọc lại được cài đặt, không cần quyền trang nhạc', async () => {
    assert.equal((await goi('GET', '/')).status, 401);
    assert.deepEqual((await goi('GET', '/', 'thuong')).data, { duLieu: null, homNay: { phien: 0, phut: 0 } });
    assert.equal((await goi('PUT', '/', 'thuong', { duLieu: { canh: 'bien', muc: { bien: 0.6 }, la: 'bo' } })).status, 200);
    assert.deepEqual((await goi('GET', '/', 'thuong')).data.duLieu, { canh: 'bien', muc: { bien: 0.6 } });
    assert.equal((await goi('GET', '/', 'pro')).data.duLieu, null);
    assert.equal((await goi('PUT', '/', 'thuong', { duLieu: { muc: { bien: 9 } } })).status, 400);
    assert.equal((await goi('PUT', '/', 'thuong', {})).status, 400);
  });

  it('phiên tập trung: gửi hai lần tính một; chưa đủ giờ thì từ chối', async () => {
    const batDau = new Date(Date.now() - 25 * 60_000).toISOString();
    for (let i = 0; i < 2; i++) assert.equal((await goi('POST', '/phien', 'thuong', { batDau, phut: 25, viec: 'Ôn từ' })).status, 200);
    assert.deepEqual((await goi('GET', `/?tu=${encodeURIComponent(new Date(Date.now() - 3_600_000).toISOString())}`, 'thuong')).data.homNay, { phien: 1, phut: 25 });
    assert.equal((await goi('POST', '/phien', 'thuong', { batDau: new Date().toISOString(), phut: 25 })).code, 'KG_PHIEN_SAI');
  });

  it('podcast: tài khoản thường 403; Pro viết, thu, sửa, xoá; người khác không chạm được', async () => {
    assert.equal((await goi('GET', '/podcast', 'thuong')).code, 'KHONG_QUYEN_NHAC');
    const t = await goi('POST', '/podcast/tap', 'pro', { ten: 'Tập đầu', loi: 'Câu một. Câu hai.' });
    assert.equal(t.status, 200);
    const f = (b: Buffer) => { const x = new FormData(); x.set('tieng', new Blob([new Uint8Array(b)]), 'a.webm'); x.set('giay', '4'); x.set('moc', '[0,2]'); return x; };
    assert.equal((await goi('POST', `/podcast/tap/${t.data.id}/tieng`, 'pro', f(Buffer.from('<html>khong phai tieng</html>')))).status, 415);
    const webm = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(64)]);
    assert.equal((await goi('POST', `/podcast/tap/${t.data.id}/tieng`, 'pro2', f(webm))).status, 404);
    const co = await goi('POST', `/podcast/tap/${t.data.id}/tieng`, 'pro', f(webm));
    assert.equal(co.status, 200);
    assert.deepEqual([co.data.kieu, co.data.giay, co.data.moc, typeof co.data.tieng, 'tiengKhoa' in co.data], ['THU', 4, [0, 2], 'string', false]);
    assert.equal((await goi('PUT', `/podcast/tap/${t.data.id}`, 'pro', { ten: 'Tập đầu', loi: 'Lời khác.', kieu: 'THU' })).data.moc, null);
    const ds = (await goi('GET', '/podcast', 'pro')).data.tap[0]; assert.equal(ds.ten, 'Tập đầu'); assert.ok(!('loi' in ds) && !('moc' in ds), 'danh sách không kèm lời');
    assert.equal((await goi('GET', `/podcast/tap/${t.data.id}`, 'pro')).data.loi, 'Lời khác.'); assert.equal((await goi('GET', `/podcast/tap/${t.data.id}`, 'pro2')).status, 404);
    assert.equal((await goi('DELETE', `/podcast/tap/${t.data.id}`, 'pro2')).status, 404);
    assert.deepEqual((await goi('GET', '/podcast', 'pro2')).data, { tap: [], kenh: [] });
    assert.equal((await goi('DELETE', `/podcast/tap/${t.data.id}`, 'pro')).status, 200);
    assert.equal((await goi('GET', '/podcast/kenh/abc', 'pro')).status, 404);
  });

  it('gửi tiếng: ghi đĩa tạm, tối đa hai lượt một người, kiểm chỗ trước khi nhận, ngắt giữa chừng thì dọn sạch', async () => {
    const http = await import('node:http'); const { existsSync, readdirSync } = await import('node:fs'); const { GOC_TAM } = await import('../services/khongGian/nhanTieng.js');
    const conLai = () => (existsSync(GOC_TAM) ? readdirSync(GOC_TAM) : []); const cho = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((r) => setTimeout(r, 10)); assert.ok(f()); };
    const id = (await goi('POST', '/podcast/tap', 'pro', { ten: 'Tập gửi', loi: 'Câu.' })).data.id as number; const url = new URL(`${base}/api/v1/khong-gian/podcast/tap/${id}/tieng`);
    /** Gửi phần đầu rồi treo, như mạng chậm. */
    const treo = () => { const q = http.request(url, { method: 'POST', headers: { Authorization: `Bearer ${token.pro}`, 'Content-Type': 'multipart/form-data; boundary=X', 'Transfer-Encoding': 'chunked' } }); q.on('error', () => undefined); q.write('--X\r\nContent-Disposition: form-data; name="tieng"; filename="a.webm"\r\n\r\nabcdef'); return q; };
    const f = () => { const x = new FormData(); x.set('tieng', new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, ...Array(60).fill(1)])]), 'a.webm'); return x; };
    const a = treo(); const b = treo(); await cho(() => conLai().length === 2);
    assert.equal((await goi('POST', `/podcast/tap/${id}/tieng`, 'pro', f())).code, 'KG_TIENG_DANG_GUI');
    a.destroy(); b.destroy(); await cho(() => conLai().length === 0);
    assert.equal((await goi('POST', `/podcast/tap/${id}/tieng`, 'pro', f())).status, 200, 'ngắt xong thì trả lại chỗ'); assert.deepEqual(conLai(), []);
    assert.equal((await goi('POST', `/podcast/tap/${id}/tieng`, 'pro', new FormData())).status, 400); assert.deepEqual(conLai(), []);
    // Đầy 1 GB: từ chối ngay khi đọc header, chưa nhận byte nào của tệp.
    const day = await prisma.tapPodcast.create({ data: { userId: uid.pro!, ten: 'đầy', loi: 'x', tiengByte: 1024 * 1024 * 1024 } });
    const dau = (n: number) => new Promise<{ s: number; c: string }>((ok, hong) => { const q = http.request(url, { method: 'POST', headers: { Authorization: `Bearer ${token.pro}`, 'Content-Type': 'multipart/form-data; boundary=X', 'Content-Length': n } }, (r) => { let t = ''; r.on('data', (x) => { t += x; }); r.on('end', () => { q.destroy(); ok({ s: r.statusCode!, c: JSON.parse(t).code }); }); }); q.on('error', hong); q.flushHeaders(); });
    assert.deepEqual(await dau(20 * 1024 * 1024), { s: 409, c: 'KG_TIENG_DAY' }); assert.deepEqual(await dau(70 * 1024 * 1024), { s: 413, c: 'KG_TIENG_LON' });
    await prisma.tapPodcast.delete({ where: { id: day.id } }); assert.deepEqual(conLai(), []);
  });

  it('podcast theo ba mức của trang nhạc; cài đặt và phiên tập trung thì mức nào cũng dùng được', async () => {
    await datCheDo('ADMIN_ONLY');
    assert.equal((await goi('GET', '/podcast', 'pro')).code, 'KHONG_QUYEN_NHAC');
    assert.equal((await goi('GET', '/', 'thuong')).status, 200);
    await datCheDo('EVERYONE');
    assert.equal((await goi('GET', '/podcast', 'thuong')).status, 200);
    await datCheDo('PRO');
    assert.equal((await goi('GET', '/podcast', 'thuong')).code, 'KHONG_QUYEN_NHAC');
  });

  it('RSS: chặn địa chỉ nội bộ kể cả khi chuyển hướng tới; không gửi thông tin người dùng', async () => {
    const thay: Array<{ url: string; h: Record<string, string> }> = [];
    __datMangChoTest(async (url, o) => {
      thay.push({ url, h: o.headers });
      if (url.includes('/chuyen')) return new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } });
      return new Response(url.includes('/rss') ? RSS : '<html></html>', { headers: { 'content-type': 'text/xml' } });
    }, async (h) => [{ address: h === 'trong.example' ? '10.0.0.5' : '93.184.216.34' }]);
    assert.equal((await goi('POST', '/podcast/kenh', 'pro', { url: 'http://127.0.0.1:3001/x' })).code, 'KG_RSS_CAM');
    assert.equal((await goi('POST', '/podcast/kenh', 'pro', { url: 'https://trong.example/rss' })).code, 'KG_RSS_CAM');
    assert.equal(thay.length, 0);
    assert.equal((await goi('POST', '/podcast/kenh', 'pro', { url: 'https://p.example/chuyen' })).code, 'KG_RSS_CAM');
    assert.equal(thay.length, 1);
    assert.equal((await goi('POST', '/podcast/kenh', 'pro', { url: 'https://p.example/trang' })).code, 'KG_RSS_KHONG_PHAI');
    const k = await goi('POST', '/podcast/kenh', 'pro', { url: 'p.example/rss' });
    assert.deepEqual([k.status, k.data.kenh.ten, k.data.tap[0].url], [200, 'Kênh thử', 'https://cdn.example/1.mp3']);
    assert.deepEqual(Object.keys(thay.at(-1)!.h).sort(), ['Accept', 'User-Agent']);
    assert.ok(!JSON.stringify(thay).includes(tag));
    assert.equal((await goi('GET', `/podcast/kenh/${k.data.kenh.id}`, 'pro2')).status, 404);
    assert.equal((await goi('GET', `/podcast/kenh/${k.data.kenh.id}`, 'pro')).data.length, 1);
    assert.equal((await goi('DELETE', `/podcast/kenh/${k.data.kenh.id}`, 'pro')).status, 200);
  });
});
