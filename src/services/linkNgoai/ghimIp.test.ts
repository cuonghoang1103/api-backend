/**
 * DNS rebinding (23/12/2026): tên miền trả IP công khai lúc kiểm rồi trả địa chỉ nội bộ lúc nối. Máy chủ THẬT nghe 127.0.0.1,
 * không gọi Internet:  npx tsx --test src/services/linkNgoai/ghimIp.test.ts
 */
import assert from 'node:assert/strict';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, afterEach, before, describe, it } from 'node:test';
import { gzipSync } from 'node:zlib';
import { goiGhimIp, lookupGhim } from './ghimIp.js';
import { __datMangChoTest, LoiTai, taiCongKhai, taiCoRao } from './taiAnToan.js';

/** Tên không tồn tại ở DNS nào: nối được nghĩa là đã đi theo IP ghim, không hỏi DNS. */
const TEN = 'khong-co-that.invalid';
const may: Server[] = []; const thay: { host?: string; duong: string }[] = [];
const dung = async (dia: string, f: RequestListener) => {
  const m = createServer((q, r) => { thay.push({ host: q.headers.host, duong: q.url ?? '' }); f(q, r); });
  await new Promise<void>((ok, hong) => { m.once('error', hong); m.listen(0, dia, ok); });
  may.push(m); return (m.address() as AddressInfo).port;
};
let cong = 0;
before(async () => {
  cong = await dung('127.0.0.1', (q, r) => {
    if (q.url === '/nen') { r.setHeader('content-encoding', 'gzip'); r.end(gzipSync('đã nén')); return; }
    if (q.url === '/hong') { r.setHeader('content-encoding', 'gzip'); r.end('không phải gzip'); return; }
    if (q.url === '/nua') { r.write('một nửa'); setTimeout(() => r.destroy(), 30); return; }
    if (q.url === '/treo') { r.write('…'); return; }
    if (q.url === '/di') { r.statusCode = 302; r.setHeader('location', `http://${TEN}:${cong}/dich`); r.end(); return; }
    r.end('CHAO');
  });
});
after(() => { for (const m of may) { m.closeAllConnections(); m.close(); } });
afterEach(() => { __datMangChoTest(null); thay.length = 0; });

describe('ghim IP đã kiểm vào kết nối', () => {
  it('nối đúng IP được giao, không hỏi DNS; Host vẫn là tên miền; nhận cả IPv6', async () => {
    const r = await goiGhimIp(`http://${TEN}:${cong}/a?b=1`, { headers: {}, ips: ['127.0.0.1'] });
    assert.equal(await r.text(), 'CHAO'); assert.deepEqual(thay, [{ host: `${TEN}:${cong}`, duong: '/a?b=1' }]);
    const c6 = await dung('::1', (_q, x) => { x.end('SAU'); }).catch(() => 0); // máy không có IPv6 thì thôi
    if (c6) assert.equal(await (await goiGhimIp(`http://${TEN}:${c6}/`, { headers: {}, ips: ['::1'] })).text(), 'SAU');
  });
  it('lookup trả đúng khuôn cho cả hai cách gọi của Node, lọc theo họ địa chỉ', () => {
    const l = lookupGhim(['1.1.1.1', '2606:4700::1111']); const ra: unknown[] = [];
    l('x', { all: true }, (_e, a) => ra.push(a)); l('x', { family: 6 }, (_e, a, f) => ra.push([a, f])); l('x', {}, (_e, a, f) => ra.push([a, f]));
    lookupGhim(['1.1.1.1'])('x', { family: 6 }, (e) => ra.push((e as NodeJS.ErrnoException).code));
    assert.deepEqual(ra, [[{ address: '1.1.1.1', family: 4 }, { address: '2606:4700::1111', family: 6 }], ['2606:4700::1111', 6], ['1.1.1.1', 4], 'ENOTFOUND']);
  });
  it('URL gõ thẳng IP chưa kiểm ⇒ từ chối, không nối', async () => {
    await assert.rejects(goiGhimIp(`http://127.0.0.1:${cong}/`, { headers: {}, ips: ['8.8.8.8'] })); assert.equal(thay.length, 0);
  });
  it('thân nén, thân hỏng, đứt giữa chừng, hết giờ: ra chữ hoặc ném lỗi, không treo', async () => {
    const o = { headers: {}, ips: ['127.0.0.1'] };
    assert.equal(await (await goiGhimIp(`http://${TEN}:${cong}/nen`, o)).text(), 'đã nén');
    for (const p of ['/hong', '/nua']) { const r = await goiGhimIp(`http://${TEN}:${cong}${p}`, o); await assert.rejects(r.text()); }
    const r = await goiGhimIp(`http://${TEN}:${cong}/treo`, { ...o, signal: AbortSignal.timeout(100) }); await assert.rejects(r.text());
  });
});

describe('DNS rebinding qua bộ tải có rào (RSS podcast, attach_from_url, link Google/Figma)', () => {
  /** DNS lật mặt: lần đầu công khai, từ lần sau là máy nội bộ. */
  const lat = (noiBo: string) => { let n = 0; return { hoi: () => n, dns: async () => [{ address: n++ ? noiBo : '93.184.216.34' }] }; };

  it('mỗi chặng hỏi DNS đúng một lần, và kết nối chỉ nhận IP của lần đó', async () => {
    for (const [ten, tai] of [['công khai', () => taiCongKhai('http://lat-mat.example/rss', { tranByte: 1000 })], ['danh sách host', () => taiCoRao('gdoc', 'https://docs.google.com/a', { tranByte: 1000 })]] as const) {
      const d = lat('127.0.0.1'); const ips: string[][] = [];
      __datMangChoTest(async (_u, i) => { ips.push(i.ips); return new Response('ok'); }, d.dns);
      await tai(); assert.equal(d.hoi(), 1, ten); assert.deepEqual(ips, [['93.184.216.34']], ten);
    }
  });
  it('chặng chuyển hướng cũng bị kiểm lại: cùng tên miền nay trỏ vào trong (IPv4, IPv6, IPv4 ánh xạ) ⇒ CAM', async () => {
    for (const x of ['127.0.0.1', '10.0.0.5', '169.254.169.254', '::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '64:ff9b::7f00:1']) {
      const d = lat(x); let goi = 0;
      __datMangChoTest(async () => { goi++; return new Response(null, { status: 302, headers: { location: 'http://lat-mat.example/trong' } }); }, d.dns);
      await assert.rejects(taiCongKhai('http://lat-mat.example/', { tranByte: 1000 }), (e: LoiTai) => e.ma === 'CAM', x); assert.equal(goi, 1, x);
    }
  });
  it('đường thật: IP đã kiểm đi tới tận socket, qua cả chuyển hướng', async () => {
    // Chỉ đổi IP công khai thành máy thử ngay trước khi nối; mọi thứ khác là mã chạy thật.
    __datMangChoTest((u, i) => { assert.deepEqual(i.ips, ['93.184.216.34']); return goiGhimIp(u, { ...i, ips: ['127.0.0.1'] }); }, async () => [{ address: '93.184.216.34' }]);
    const r = await taiCongKhai(`http://${TEN}:${cong}/di`, { tranByte: 1000 });
    assert.equal(r.byte.toString(), 'CHAO'); assert.deepEqual(thay.map((t) => t.duong), ['/di', '/dich']);
  });
});
