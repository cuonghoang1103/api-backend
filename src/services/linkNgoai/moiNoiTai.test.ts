/**
 * Mọi nơi máy chủ tải URL do người dùng / nội dung ngoài đưa vào (23/12/2026) phải nối ĐÚNG IP vừa kiểm:
 * doc_web · webhook ra ngoài · Resources (GET/HEAD) · Hub "dán link" · GitLab tự host · bìa nhạc · bộ tải chung.
 * DNS giả, máy chủ thật chỉ nghe 127.0.0.1, không gọi Internet, không cần CSDL:
 *   npx tsx --test src/services/linkNgoai/moiNoiTai.test.ts
 */
process.env.JWT_SECRET ||= 'x'.repeat(48);
process.env.DATABASE_URL ||= 'postgresql://x:x@127.0.0.1:1/x';
import assert from 'node:assert/strict';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, afterEach, before, describe, it } from 'node:test';
import type { GoiGhim } from './ghimIp.js';

const { goiGhimIp } = await import('./ghimIp.js');
const { __datMangChoTest, LoiTai, taiCongKhai } = await import('./taiAnToan.js');
const { docWeb } = await import('../agent/webTool.js');
const wh = await import('../work/webhooks.service.js');
const res = await import('../work/resources.service.js');
const { scrapeUrl } = await import('../hub.service.js');
const git = await import('../work/gitSource.js');
const { downloadImageToR2 } = await import('../youtubeAudio.service.js');

const CONG_KHAI = '93.184.216.34';
const NOI_BO = ['127.0.0.1', '10.0.0.5', '172.18.0.3', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::'];
type Goi = { url: string; ips: readonly string[]; method?: string; body?: string };

/** Ghim IP công khai lúc kiểm; ngay trước khi nối mới đổi sang máy thử ở 127.0.0.1 — phần còn lại là mã thật. */
const quaMayThu = (nhat: Goi[]) => (url: string, i: GoiGhim) => { nhat.push({ url, ips: i.ips, method: i.method, body: i.body }); return goiGhimIp(url, { ...i, ips: ['127.0.0.1'] }); };
/** DNS lật mặt: lần đầu công khai, từ lần hai trỏ vào trong. */
const lat = (noiBo = '127.0.0.1') => { let n = 0; return { hoi: () => n, dns: async () => [{ address: n++ ? noiBo : CONG_KHAI }] }; };
const mot = (ip: string) => async () => [{ address: CONG_KHAI }, { address: ip }];

const may: Server[] = []; const nhan: string[] = [];
const dung = async (f: RequestListener) => {
  const m = createServer((q, r) => { nhan.push(`${q.method} ${q.headers.host} ${q.url}`); f(q, r); });
  await new Promise<void>((ok) => { m.listen(0, '127.0.0.1', ok); });
  may.push(m); return (m.address() as AddressInfo).port;
};
let cong = 0;
before(async () => {
  cong = await dung((q, r) => {
    if (q.url === '/di') { r.statusCode = 302; r.setHeader('location', '/trang'); r.end(); return; }
    if (q.url === '/vao-trong') { r.statusCode = 302; r.setHeader('location', 'http://169.254.169.254/latest/meta-data/'); r.end(); return; }
    if (q.url === '/treo') { r.setHeader('content-type', 'text/html'); r.write('<title>…'); return; }
    if (q.url === '/lon') { r.setHeader('content-type', 'application/json'); const day = () => { while (r.write(Buffer.alloc(65536, 32))); }; r.on('drain', day); day(); return; }
    if (q.url === '/nhan') { let b = ''; q.on('data', (c) => { b += c; }); q.on('end', () => r.end(`${q.method}|${q.headers['content-length']}|${b}`)); return; }
    r.setHeader('content-type', 'text/html'); r.end('<title>Trang thật</title><p>CHAO</p>');
  });
});
after(() => { for (const m of may) { m.closeAllConnections(); m.close(); } });
afterEach(() => { __datMangChoTest(null); wh._setWebhookNetForTests(null); res._setResourceNetForTests(null); git.__setGitFetchForTests(null); nhan.length = 0; });

const gitlab = { provider: 'GITLAB' as const, repo: 'g/p', apiBase: 'https://gitlab.nhom.example/api/v4', webBase: 'https://gitlab.nhom.example', token: 'x'.repeat(24), projectId: 1 };
const guiHook = (url: string) => wh.postSignedWebhook(url, 'whsec_x', 'ping', 'd1', { type: 'ping' });

describe('goiGhimIp: POST, HEAD, trần thân', () => {
  it('POST gửi đủ thân + content-length; HEAD không có thân', async () => {
    const o = { headers: {}, ips: ['127.0.0.1'] };
    assert.equal(await (await goiGhimIp(`http://a.invalid:${cong}/nhan`, { ...o, method: 'POST', body: '{"ă":1}' })).text(), 'POST|8|{"ă":1}');
    const h = await goiGhimIp(`http://a.invalid:${cong}/trang`, { ...o, method: 'HEAD' });
    assert.equal(h.status, 200); assert.equal(h.body, null);
    assert.equal(nhan[1], `HEAD a.invalid:${cong} /trang`);
  });
  it('thân chảy vô tận ⇒ cắt ở trần, người đọc nhận lỗi', async () => {
    const r = await goiGhimIp(`http://a.invalid:${cong}/lon`, { headers: {}, ips: ['127.0.0.1'], tranByte: 200_000 });
    await assert.rejects(r.text());
  });
});

describe('DNS rebinding: mỗi lượt hỏi DNS đúng một lần, chỉ nối tới IP của lần đó', () => {
  it('doc_web', async () => {
    const d = lat(); const goi: Goi[] = [];
    __datMangChoTest(quaMayThu(goi), d.dns);
    const kq = await docWeb({ url: `http://lat.example:${cong}/trang` });
    assert.match(kq.content, /CHAO/); assert.equal(d.hoi(), 1); assert.deepEqual(goi.map((g) => g.ips), [[CONG_KHAI]]);
  });
  it('webhook', async () => {
    const d = lat(); const goi: Goi[] = [];
    wh._setWebhookNetForTests({ lookup: d.dns, fetch: async (url, i) => { goi.push({ url, ips: i.ips, method: i.method, body: i.body }); return new Response('ok'); } });
    assert.deepEqual(await guiHook('https://lat.example/hook'), { ok: true, status: 200 });
    assert.equal(d.hoi(), 1); assert.deepEqual(goi[0]!.ips, [CONG_KHAI]); assert.equal(goi[0]!.method, 'POST'); assert.equal(goi[0]!.body, '{"type":"ping"}');
  });
  it('Resources: GET và HEAD', async () => {
    for (const method of ['GET', 'HEAD'] as const) {
      const d = lat(); const goi: Goi[] = [];
      res._setResourceNetForTests({ lookup: d.dns, fetch: async (url, i) => { goi.push({ url, ips: i.ips, method: i.method }); return new Response(method === 'HEAD' ? null : 'x'); } });
      assert.equal((await res.safeFetch('https://lat.example/a', { method })).status, 200);
      assert.equal(d.hoi(), 1); assert.deepEqual(goi, [{ url: 'https://lat.example/a', ips: [CONG_KHAI], method }]);
    }
  });
  it('Hub', async () => {
    const d = lat(); const goi: Goi[] = [];
    __datMangChoTest(quaMayThu(goi), d.dns);
    assert.equal((await scrapeUrl(1, `http://lat.example:${cong}/trang`)).title, 'Trang thật');
    assert.equal(d.hoi(), 1); assert.deepEqual(goi.map((g) => g.ips), [[CONG_KHAI]]);
  });
  it('GitLab tự host (token chỉ đọc không tới được máy nội bộ)', async () => {
    const d = lat(); const goi: Goi[] = [];
    __datMangChoTest(async (url, i) => { goi.push({ url, ips: i.ips }); return new Response(JSON.stringify({ default_branch: 'dev' })); }, d.dns);
    assert.equal((await git.repoMeta(gitlab)).defaultBranch, 'dev');
    assert.equal(d.hoi(), 1); assert.deepEqual(goi, [{ url: 'https://gitlab.nhom.example/api/v4/projects/g%2Fp', ips: [CONG_KHAI] }]);
  });
});

describe('tên miền trỏ vào trong (IPv4, IPv6, IPv4 ánh xạ), dù chỉ MỘT bản ghi ⇒ không lượt gọi nào', () => {
  it('mọi nơi tải', async () => {
    let goi = 0; const dem = async () => { goi++; return new Response('x'); };
    for (const ip of NOI_BO) {
      const l = mot(ip);
      __datMangChoTest(dem, l); wh._setWebhookNetForTests({ fetch: dem, lookup: l }); res._setResourceNetForTests({ fetch: dem, lookup: l });
      assert.match((await docWeb({ url: 'http://xau.example/' })).content, /nội bộ/, ip);
      assert.equal((await guiHook('https://xau.example/')).ok, false, ip);
      await assert.rejects(res.safeFetch('https://xau.example/'), (e: { kind?: string }) => e.kind === 'BLOCKED', ip);
      await assert.rejects(scrapeUrl(1, 'http://xau.example/'), (e: { code?: string }) => e.code === 'PRIVATE_HOST', ip);
      git.clearSourceCache(); await assert.rejects(git.repoMeta(gitlab), (e: { code?: string }) => e.code === 'WORK_GIT_UPSTREAM', ip);
      assert.equal(await downloadImageToR2('https://xau.example/bia.jpg'), null, ip);
      await assert.rejects(taiCongKhai('https://xau.example/', { tranByte: 10 }), (e: InstanceType<typeof LoiTai>) => e.ma === 'CAM', ip);
    }
    assert.equal(goi, 0);
  });
  it('gõ thẳng IP / tên máy trong mạng docker / tài khoản trong URL', async () => {
    let goi = 0; __datMangChoTest(async () => { goi++; return new Response('x'); }, async () => [{ address: CONG_KHAI }]);
    for (const u of ['http://127.0.0.1/', 'http://[::1]/', 'http://[::ffff:10.0.0.1]/', 'http://postgres:5432/', 'http://localhost./', 'http://x.internal/', 'http://a:b@example.com/', 'file:///etc/passwd']) {
      await assert.rejects(taiCongKhai(u, { tranByte: 10 }), (e: InstanceType<typeof LoiTai>) => e.ma === 'CAM', u);
    }
    assert.match((await docWeb({ url: 'http://localhost:3000/' })).content, /web_mo/, 'vẫn chỉ đường dùng trình duyệt trong app');
    assert.equal(goi, 0);
  });
});

describe('chuyển hướng, cổng lạ, treo', () => {
  it('http→https và chuyển hướng công khai vẫn chạy; chuyển vào trong ⇒ dừng', async () => {
    const goi: Goi[] = [];
    const chuyen = async (url: string, i: GoiGhim) => { goi.push({ url, ips: i.ips }); return url.startsWith('http:') ? new Response(null, { status: 301, headers: { location: url.replace('http:', 'https:') } }) : new Response('<title>T</title>CHAO', { headers: { 'content-type': 'text/html' } }); };
    const dns = async () => [{ address: CONG_KHAI }];
    __datMangChoTest(chuyen, dns); res._setResourceNetForTests({ fetch: chuyen, lookup: dns });
    assert.match((await docWeb({ url: 'http://web.example/a' })).content, /CHAO/);
    assert.equal((await scrapeUrl(1, 'http://web.example/a')).url, 'https://web.example/a');
    assert.equal((await res.safeFetch('http://web.example/a')).finalUrl, 'https://web.example/a');
    assert.equal((await taiCongKhai('http://web.example/a', { tranByte: 100 })).url, 'https://web.example/a');
    assert.equal(goi.length, 8);

    goi.length = 0; __datMangChoTest(quaMayThu(goi), dns);
    assert.match((await docWeb({ url: `http://web.example:${cong}/di` })).content, /CHAO/);
    assert.match((await docWeb({ url: `http://web.example:${cong}/vao-trong` })).content, /nội bộ/);
    await assert.rejects(scrapeUrl(1, `http://web.example:${cong}/vao-trong`), (e: { code?: string }) => e.code === 'PRIVATE_HOST');
    assert.equal(nhan.filter((x) => x.includes('169.254')).length, 0);
  });
  it('danh sách miền của nơi gọi (ảnh đại diện OAuth) xét ở mọi chặng, TRƯỚC khi gọi', async () => {
    const goi: string[] = [];
    __datMangChoTest(async (u) => { goi.push(u); return new Response(null, { status: 302, headers: { location: 'https://la.example/x' } }); }, async () => [{ address: CONG_KHAI }]);
    const theo = (u: URL) => u.hostname === 'graph.facebook.com';
    await assert.rejects(taiCongKhai('https://graph.facebook.com/1/picture', { tranByte: 10, theo }), (e: InstanceType<typeof LoiTai>) => e.ma === 'CAM');
    await assert.rejects(taiCongKhai('https://la.example/', { tranByte: 10, theo }), (e: InstanceType<typeof LoiTai>) => e.ma === 'CAM');
    assert.deepEqual(goi, ['https://graph.facebook.com/1/picture']);
  });
  it('webhook: Slack/Discord hợp lệ; cổng lạ, http, 3xx ⇒ từ chối. Resources: cổng lạ ⇒ BLOCKED', async () => {
    let st = 200; const goi: string[] = [];
    wh._setWebhookNetForTests({ lookup: async () => [{ address: CONG_KHAI }], fetch: async (u) => { goi.push(u); return new Response(null, { status: st, headers: st === 302 ? { location: 'https://127.0.0.1/' } : {} }); } });
    for (const u of ['https://hooks.slack.com/services/T/B/x', 'https://discord.com/api/webhooks/1/y']) assert.equal((await guiHook(u)).ok, true, u);
    for (const u of ['https://a.example:8443/', 'http://a.example/', 'https://u:p@a.example/']) assert.equal((await guiHook(u)).ok, false, u);
    st = 302; assert.match((await guiHook('https://a.example/')).error ?? '', /Redirects are not followed/);
    assert.equal(goi.length, 3);
    for (const p of [22, 3001, 5432, 6379]) await assert.rejects(res.safeFetch(`http://a.example:${p}/`), (e: { kind?: string }) => e.kind === 'BLOCKED', String(p));
  });
  it('trang treo giữa chừng ⇒ hết giờ, không treo theo', async () => {
    const goi: Goi[] = [];
    __datMangChoTest(quaMayThu(goi), async () => [{ address: CONG_KHAI }]);
    await assert.rejects(taiCongKhai(`http://web.example:${cong}/treo`, { tranByte: 1000, hetGioMs: 150 }), (e: InstanceType<typeof LoiTai>) => e.ma === 'MANG');
    // Resources chỉ mở cổng web quen thuộc ⇒ đổi cổng ngay trước khi nối.
    res._setResourceNetForTests({ lookup: async () => [{ address: CONG_KHAI }], fetch: (u, i) => goiGhimIp(u.replace('web.example', `web.example:${cong}`), { ...i, ips: ['127.0.0.1'] }) });
    await assert.rejects(res.safeFetch('http://web.example/treo', { readBody: true, timeoutMs: 150 }), (e: { kind?: string }) => e.kind === 'TIMEOUT');
  });
});
