/**
 * Kho chứng chỉ nơi khác cấp + nhắc hết hạn, qua HTTP thật + Postgres; R2 là kho giả trong RAM (storageSandbox tự bật khi test).
 *   DATABASE_URL=… npx tsx --test src/routes/certificate.ngoai.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { default: sharp } = await import('sharp');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { errorHandler } = await import('../middleware/errorHandler.js');
const { getStorageProvider } = await import('../storage/StorageProvider.js');
const N = await import('../services/chungNhan/ngoai.js');

const RUN = await (async () => {
  if (!process.env.DATABASE_URL || !['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL).hostname)) return false;
  try { await Promise.race([prisma.$queryRaw`SELECT 1 FROM "external_certificates" LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
})();
const tag = `cx${Date.now().toString(36)}`;
type U = { id: number; token: string };
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');

it('mốc nhắc: 90, 30, 7, mỗi mốc một lần', () => {
  assert.deepEqual([91, 90, 31, 30, 8, 7, 0, -1].map((c) => N.mocCanNhac(c, null)), [null, 90, 90, 30, 30, 7, 7, null]);
  assert.deepEqual([[60, 90], [30, 90], [20, 30], [7, 30], [3, 7]].map(([c, d]) => N.mocCanNhac(c!, d!)), [null, 30, null, 7, null]);
  assert.equal(N.conNgay(new Date('2026-12-24T00:00:00Z'), Date.parse('2026-12-22T17:30:00Z')), 1, '0:30 ngày 23 giờ Việt Nam');
});
it('loại tệp đọc theo nội dung', async () => {
  const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).png().toBuffer();
  assert.equal((await N.loaiThat(png))?.mime, 'image/png'); assert.equal((await N.loaiThat(PDF))?.mime, 'application/pdf');
  for (const b of [Buffer.from('<html><script>alert(1)</script></html>'), Buffer.from('MZ\x90\x00 chương trình giả dạng'), Buffer.concat([png.subarray(0, 20), Buffer.from('hỏng')]), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), Buffer.from('%PDF-1.4 cụt đuôi'), Buffer.alloc(0)]) assert.equal(await N.loaiThat(b), null);
  assert.equal(N.tenTep(Buffer.from('../../bằng "giỏi"\u202E.pdf', 'utf8').toString('latin1')), 'bằng giỏi.pdf');
});

describe('kho chứng chỉ ngoài (HTTP + CSDL)', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = ''; let server: import('node:http').Server; const ids: number[] = []; let A: U; let B: U;
  const nguoi = async (t: string): Promise<U> => {
    const u = await prisma.user.create({ data: { username: `${tag}_${t}`, email: `${tag}_${t}@example.invalid` } }); ids.push(u.id); const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const goi = async (u: U | null, m: string, p: string, body?: FormData | object) => {
    const f = body instanceof FormData; const r = await fetch(`${base}/api/v1/certificates${p}`, { method: m, body: f ? body : body ? JSON.stringify(body) : undefined, headers: { ...(body && !f ? { 'Content-Type': 'application/json' } : {}), ...(u ? { Authorization: `Bearer ${u.token}` } : {}) } });
    const buf = Buffer.from(await r.arrayBuffer()); let j: any = null; try { j = JSON.parse(buf.toString()); } catch { /* tệp */ } return { status: r.status, h: r.headers, buf, chu: buf.toString(), j, data: j?.data };
  };
  const don = (o: Record<string, string>, tep?: { b: Buffer; ten: string; loai: string }) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); if (tep) f.append('tep', new Blob([new Uint8Array(tep.b)], { type: tep.loai }), tep.ten); return f; };
  const soTep = async () => (await getStorageProvider().list(`chung-chi-ngoai/${A.id}/`)).length;
  before(async () => {
    const { default: r } = await import('./certificate.routes.js'); const app = express(); app.use(express.json()); app.use('/api/v1/certificates', r); app.use(errorHandler);
    server = app.listen(0); await new Promise((x) => server.once('listening', x)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; A = await nguoi('a'); B = await nguoi('b');
  });
  after(async () => { await prisma.user.deleteMany({ where: { id: { in: ids } } }); server?.closeAllConnections(); server?.close(); await prisma.$disconnect(); });

  let id = 0;
  it('cất kèm tệp PDF; chỉ chủ xem, tải, sửa, xoá; khoá tệp không lộ', async () => {
    const r = await goi(A, 'POST', '/ngoai', don({ ten: '  CKA ', noiCap: 'Linux Foundation', ngayCap: '2026-01-10', ngayHetHan: '2028-01-10', duongDan: 'ti-md.linuxfoundation.org/x?a=1' }, { b: PDF, ten: 'bằng CKA.pdf', loai: 'text/html' }));
    assert.equal(r.status, 201, r.chu); id = r.data.id; assert.equal(r.data.ten, 'CKA'); assert.equal(r.data.duongDan, 'https://ti-md.linuxfoundation.org/x?a=1'); assert.deepEqual(r.data.tep, { ten: 'bằng CKA.pdf', loai: 'application/pdf', co: PDF.length }); assert.doesNotMatch(r.chu, /chung-chi-ngoai|tepKhoa|userId/);
    const t = await goi(A, 'GET', `/ngoai/${id}/tep`); assert.equal(t.status, 200); assert.ok(t.buf.equals(PDF)); assert.equal(t.h.get('content-type'), 'application/pdf'); assert.equal(t.h.get('x-content-type-options'), 'nosniff'); assert.match(t.h.get('cache-control')!, /no-store/);
    for (const [u, m, p] of [[null, 'GET', '/ngoai'], [null, 'GET', `/ngoai/${id}/tep`]] as const) assert.equal((await goi(u, m, p)).status, 401);
    for (const [m, p, b] of [['GET', `/ngoai/${id}/tep`], ['PATCH', `/ngoai/${id}`, { ten: 'x' }], ['DELETE', `/ngoai/${id}`], ['PUT', `/ngoai/${id}/cv`, { co: true }]] as const) assert.equal((await goi(B, m, p, b)).status, 404, `${m} ${p}`);
    assert.deepEqual((await goi(B, 'GET', '/ngoai')).data, []);
  });
  it('từ chối tệp giả, tệp quá 10 MB, ngày ngược, đường dẫn lạ, thiếu tên; không để lại tệp', async () => {
    const n = await soTep(); const T = { ten: 'X' };
    assert.equal((await goi(A, 'POST', '/ngoai', don(T, { b: Buffer.from('<html>giả làm pdf</html>'), ten: 'a.pdf', loai: 'application/pdf' }))).status, 415);
    const lon = await goi(A, 'POST', '/ngoai', don(T, { b: Buffer.concat([PDF, Buffer.alloc(10 * 1024 * 1024)]), ten: 'a.pdf', loai: 'application/pdf' })); assert.equal(lon.status, 413); assert.equal(lon.j.code, 'EXT_CERT_TOO_BIG');
    const sai: Record<string, string>[] = [{ ten: ' ' }, { ten: 'x', ngayCap: '2026-05-01', ngayHetHan: '2026-04-01' }, { ten: 'x', ngayHetHan: '2026-02-30' }, { ten: 'x', duongDan: 'javascript:alert(1)' }, { ten: 'x', duongDan: 'https://a:b@c.com' }, { ten: 'y'.repeat(201) }];
    for (const o of sai) assert.equal((await goi(A, 'POST', '/ngoai', don(o))).status, 400, JSON.stringify(o).slice(0, 60));
    assert.equal(await soTep(), n); assert.equal((await goi(A, 'GET', '/ngoai')).data.length, 1);
  });
  it('đổi tệp thì xoá tệp cũ; bỏ tệp thì hết tệp', async () => {
    const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#0a0' } }).png().toBuffer();
    const r = await goi(A, 'PATCH', `/ngoai/${id}`, don({ ten: 'CKA 2' }, { b: png, ten: 'a.png', loai: 'image/png' })); assert.equal(r.data.tep.loai, 'image/png'); assert.equal(r.data.noiCap, 'Linux Foundation', 'trường không gửi thì giữ nguyên'); assert.equal(await soTep(), 1);
    const b = await goi(A, 'PATCH', `/ngoai/${id}`, don({ boTep: 'true' })); assert.equal(b.data.tep, null); assert.equal(await soTep(), 0); assert.equal((await goi(A, 'GET', `/ngoai/${id}/tep`)).status, 404);
  });
  it('đưa vào CV: bấm ba lần cùng lúc một dòng; sửa thì CV đổi theo; gỡ bên CV thì trang này biết', async () => {
    for (const r of await Promise.all([1, 2, 3].map(() => goi(A, 'PUT', `/ngoai/${id}/cv`, { co: true })))) assert.equal(r.status, 200);
    const cv = () => prisma.cvCertification.findMany({ where: { profile: { userId: A.id } } }); assert.equal((await cv()).length, 1);
    await goi(A, 'PATCH', `/ngoai/${id}`, { ten: 'CKA 3', ngayHetHan: '2029-01-10' }); const [c] = await cv(); assert.equal(c!.name, 'CKA 3'); assert.equal(c!.expiryDate!.toISOString().slice(0, 10), '2029-01-10');
    await prisma.cvCertification.delete({ where: { id: c!.id } }); assert.equal((await goi(A, 'GET', '/ngoai')).data[0].trongCv, false);
    await goi(A, 'PUT', `/ngoai/${id}/cv`, { co: true }); await goi(A, 'PUT', `/ngoai/${id}/cv`, { co: false }); assert.equal((await cv()).length, 0);
  });
  it('nhắc hết hạn: đúng mốc, hai lượt cùng lúc gửi một lần, gia hạn thì nhắc lại', async () => {
    const now = Date.parse('2026-12-23T01:30:00Z'); const sau = (n: number) => new Date(N.homNay(now).getTime() + n * 86_400_000).toISOString().slice(0, 10);
    await goi(A, 'PATCH', `/ngoai/${id}`, { ngayHetHan: sau(90) }); const gui: string[] = []; const chay = (t = now) => N.nhacHetHan(async (u, tieuDe) => { if (u === A.id) gui.push(tieuDe); }, t);
    await Promise.all([chay(), chay(), chay()]); assert.equal(gui.length, 1); assert.match(gui[0]!, /CKA 3 còn 90 ngày/);
    await chay(now + 86_400_000); assert.equal(gui.length, 1, 'còn 89 ngày thì không nhắc'); await chay(now + 60 * 86_400_000); await chay(now + 83 * 86_400_000); await chay(now + 88 * 86_400_000); await chay(now + 95 * 86_400_000); assert.equal(gui.length, 3);
    await goi(A, 'PATCH', `/ngoai/${id}`, { ngayHetHan: sau(200) }); await goi(A, 'PATCH', `/ngoai/${id}`, { ngayHetHan: sau(20) }); await chay(); assert.equal(gui.length, 4);
    const { nhacChungChi } = await import('../services/notification.service.js'); await nhacChungChi(A.id, null, 'T', 'B'); const tb = await prisma.socialNotification.findFirstOrThrow({ where: { receiverId: A.id } }); assert.equal((tb.payload as { url: string }).url, '/certificates/my#ngoai');
  });
  it('xoá tờ thì xoá cả tệp và dòng trong CV; xoá tài khoản cũng vậy', async () => {
    const r = await goi(A, 'POST', '/ngoai', don({ ten: 'IELTS 6.5' }, { b: PDF, ten: 'i.pdf', loai: 'application/pdf' })); await goi(A, 'PUT', `/ngoai/${r.data.id}/cv`, { co: true }); assert.equal(await soTep(), 1);
    await goi(A, 'DELETE', `/ngoai/${r.data.id}`); assert.equal(await soTep(), 0); assert.equal(await prisma.cvCertification.count({ where: { profile: { userId: A.id } } }), 0);
    await goi(A, 'POST', '/ngoai', don({ ten: 'JLPT N5' }, { b: PDF, ten: 'j.pdf', loai: 'application/pdf' })); assert.equal(await soTep(), 1);
    const { anonymizeAccount } = await import('../services/dataRights.service.js'); await anonymizeAccount(A.id); assert.equal(await soTep(), 0); assert.equal(await prisma.externalCertificate.count({ where: { userId: A.id } }), 0);
  });
});
