/**
 * Cổng lọc của trạm: proxy THẬT + máy chủ giả cục bộ + DNS giả. Không ra mạng. Tên "công khai" phân giải ra 93.184.216.34;
 * `noiDen` chỉ đổi chỗ nối SAU khi cổng đã kiểm xong địa chỉ đó.  npx tsx --test congLoc.test.ts
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { docDauChan, locDinhDang, loiTuCong, moCongLoc, thamSoCong, type TuyChonCong } from './congLoc.ts';

const CK = '93.184.216.34';
const TAM = mkdtempSync(path.join(os.tmpdir(), 'cong-loc-'));
/** Máy chủ giả: vừa là "web công khai", vừa là "dịch vụ nội bộ" — yêu cầu nào lọt tới đều ghi lại. */
const toi: string[] = [];
let dauCuoi: http.IncomingHttpHeaders = {};
const web = http.createServer((q, r) => {
  toi.push(`${q.headers.host}${q.url}`);
  dauCuoi = q.headers;
  const m = q.url!.match(/^\/chuyen\?toi=(.+)$/);
  if (m) { r.writeHead(302, { location: decodeURIComponent(m[1]!) }).end(); return; }
  r.writeHead(200, { 'content-type': 'video/mp4' }).end('VIDEO');
});
await new Promise<void>((ok) => web.listen(0, '127.0.0.1', ok));
const CONG_WEB = (web.address() as net.AddressInfo).port;
test.after(() => { web.close(); web.closeAllConnections(); rmSync(TAM, { recursive: true, force: true }); });

const BANG: Record<string, string[]> = { 'video.test': [CK], 'cdn.test': [CK], 'xau.test': ['192.168.1.1'], 'tron.test': [CK, '127.0.0.1'], 'xy.mcdn.bilivideo.cn': [CK] };
const dangMo: Array<{ dong: () => Promise<void> }> = [];
test.after(() => Promise.all(dangMo.map((c) => c.dong()))); // test hỏng giữa chừng cũng không treo tiến trình
async function mo(o: Partial<TuyChonCong> = {}) {
  const noi: string[] = [];
  const c = await moCongLoc({
    phanGiai: async (t) => { if (!BANG[t]) throw Object.assign(new Error(), { code: 'ENOTFOUND' }); return BANG[t]!.map((address) => ({ address })); },
    noiDen: (ip, cong) => { noi.push(`${ip}:${cong}`); return { host: '127.0.0.1', port: CONG_WEB }; },
    ...o,
  });
  dangMo.push(c);
  return Object.assign(c, { noi });
}
type C = Awaited<ReturnType<typeof mo>>;
const auth = (c: C) => `Basic ${Buffer.from(new URL(c.url).username + ':' + new URL(c.url).password).toString('base64')}`;
/** GET qua cổng, đi theo chuyển hướng như yt-dlp. */
async function lay(c: C, link: string, o: { auth?: string | null } = {}): Promise<{ ma: number; than: string }> {
  for (let i = 0; i < 6; i++) {
    const r = await new Promise<{ ma: number; than: string; toi?: string }>((ok, hong) => {
      const h: http.OutgoingHttpHeaders = { host: 'x' };
      const a = o.auth === undefined ? auth(c) : o.auth;
      if (a) h['proxy-authorization'] = a;
      http.get({ host: '127.0.0.1', port: c.cong, path: link, headers: h, agent: false }, (t) => {
        let b = ''; t.on('data', (x) => { b += x; }); t.on('end', () => ok({ ma: t.statusCode!, than: b, ...(t.headers.location ? { toi: t.headers.location } : {}) })); t.on('error', hong);
      }).on('error', hong);
    });
    if (!r.toi) return r;
    link = new URL(r.toi, link).href;
  }
  throw new Error('chuyển hướng quá nhiều');
}
/** CONNECT thô ⇒ mã trả về (và gửi một GET qua hầm nếu 200). */
async function ham(c: C, dich: string, coAuth = true): Promise<{ ma: number; than: string }> {
  return new Promise((ok, hong) => {
    const k = net.connect(c.cong, '127.0.0.1');
    let b = '', da = false;
    k.on('connect', () => k.write(`CONNECT ${dich} HTTP/1.1\r\nHost: ${dich}\r\n${coAuth ? `Proxy-Authorization: ${auth(c)}\r\n` : ''}\r\n`));
    k.on('data', (x) => { b += x; if (!da && b.includes('\r\n\r\n') && b.startsWith('HTTP/1.1 200')) { da = true; k.write('GET /ham HTTP/1.1\r\nHost: qua-ham\r\nConnection: close\r\n\r\n'); } });
    k.on('close', () => ok({ ma: Number(b.split(' ')[1]), than: b }));
    k.on('error', hong);
  });
}

test('link công khai chạy bình thường: http + CONNECT, nối đúng IP đã kiểm, không lộ mật khẩu cổng cho web', async () => {
  const c = await mo();
  assert.deepEqual(await lay(c, 'http://video.test/a.mp4?x=1'), { ma: 200, than: 'VIDEO' });
  assert.equal(toi.at(-1), 'video.test/a.mp4?x=1');
  assert.equal(dauCuoi['proxy-authorization'], undefined);
  const h = await ham(c, 'video.test:443');
  assert.equal(h.ma, 200); assert.match(h.than, /VIDEO/);
  assert.deepEqual(c.noi, [`${CK}:80`, `${CK}:443`]);
  assert.deepEqual(c.chan, []);
  await c.dong();
});

test('địa chỉ nội bộ bị chặn ở cả hai đường, không gói nào tới đích', async () => {
  const c = await mo(); const truoc = toi.length;
  for (const h of ['127.0.0.1', '2130706433', '0x7f000001', '0177.0.0.1', '127.1', 'localhost', 'localhost.', 'a.localhost', '[::1]', '[::ffff:127.0.0.1]', '[::ffff:7f00:1]', '[64:ff9b::7f00:1]',
    '169.254.169.254', '192.168.1.1', '100.64.0.1', 'xau.test', 'xau.test.', 'tron.test']) {
    assert.equal((await lay(c, `http://${h}/`)).ma, 403, `GET ${h}`);
    assert.equal((await ham(c, `${h}:443`)).ma, 403, `CONNECT ${h}`);
    assert.equal(c.chan.at(-1)!.lyDo, 'NOI_BO', h);
  }
  assert.equal(toi.length, truoc); assert.deepEqual(c.noi, []);
  assert.equal(loiTuCong(c.chan)!.noiBo, true);
  await c.dong();
});

test('mạng của chính máy này bị chặn dù là IP "công khai" (IPv6 trong nhà)', async (t) => {
  t.mock.method(os, 'networkInterfaces', () => ({ en0: [{ address: '2001:ee0:1:2::5', cidr: '2001:ee0:1:2::5/64', family: 'IPv6' }, { address: '8.8.4.9', cidr: '8.8.4.9/24', family: 'IPv4' }] }));
  const c = await mo();
  assert.equal((await ham(c, '[2001:ee0:1:2::99]:443')).ma, 403);
  assert.equal((await ham(c, '8.8.4.200:443')).ma, 403);
  assert.equal((await ham(c, '[2001:ee0:1:3::99]:443')).ma, 200);
  assert.equal((await ham(c, '8.8.5.1:443')).ma, 200);
  await c.dong();
});

test('chuyển hướng 1 bước và nhiều bước vào nội bộ', async () => {
  const c = await mo(); const e = encodeURIComponent;
  assert.equal((await lay(c, `http://video.test/chuyen?toi=${e('http://cdn.test/ok')}`)).than, 'VIDEO');
  const truoc = toi.length;
  assert.equal((await lay(c, `http://video.test/chuyen?toi=${e('http://127.0.0.1/quan-tri')}`)).ma, 403);
  assert.equal((await lay(c, `http://video.test/chuyen?toi=${e(`http://cdn.test/chuyen?toi=${e(`http://video.test/chuyen?toi=${e('http://xau.test/quan-tri')}`)}`)}`)).ma, 403);
  assert.equal(toi.slice(truoc).filter((x) => x.includes('quan-tri') && !x.includes('chuyen')).length, 0);
  assert.equal(toi.length - truoc, 4);
  await c.dong();
});

test('DNS rebinding: kiểm lại mỗi kết nối, và nối đúng địa chỉ vừa kiểm (một lần tra cho một kết nối)', async () => {
  let lan = 0;
  const c = await mo({ phanGiai: async () => [{ address: ++lan === 1 ? CK : '127.0.0.1' }] });
  assert.equal((await lay(c, 'http://doi.test/1')).ma, 200);
  assert.equal(lan, 1); assert.deepEqual(c.noi, [`${CK}:80`]);
  assert.equal((await lay(c, 'http://doi.test/2')).ma, 403);
  assert.equal((await ham(c, 'doi.test:443')).ma, 403);
  assert.deepEqual(c.noi, [`${CK}:80`]);
  await c.dong();
});

test('cổng: 80/443; cổng lạ chỉ khi ghi trong link (đúng tên máy) hoặc CDN Bilibili; IP nội bộ vẫn chặn', async () => {
  const c = await mo({ link: 'http://video.test:8080/a.mp4' });
  assert.equal((await lay(c, 'http://video.test:8080/a')).ma, 200);
  assert.equal((await lay(c, 'http://video.test:8081/a')).ma, 403);
  assert.equal((await lay(c, 'http://cdn.test:8080/a')).ma, 403);
  assert.equal((await ham(c, 'xy.mcdn.bilivideo.cn:4483')).ma, 200);
  assert.equal((await ham(c, 'xy.mcdn.bilivideo.cn:22')).ma, 403);
  assert.equal((await ham(c, 'evilbilivideo.cn:4483')).ma, 502);
  await c.dong();
  const d = await mo({ link: 'http://video.test:22/a' });
  assert.equal((await lay(d, 'http://video.test:22/a')).ma, 403);
  assert.match(loiTuCong(d.chan)!.loi, /cổng lạ.*Hãy tải video trên máy bạn/);
  await d.dong();
});

test('tiến trình khác không dùng nhờ được: thiếu/sai mật khẩu ⇒ 407; yêu cầu méo ⇒ 400; chỉ nghe loopback', async () => {
  const c = await mo();
  assert.equal((await lay(c, 'http://video.test/', { auth: null })).ma, 407);
  assert.equal((await lay(c, 'http://video.test/', { auth: `Basic ${Buffer.from('lt:sai').toString('base64')}` })).ma, 407);
  assert.equal((await ham(c, 'video.test:443', false)).ma, 407);
  for (const d of ['video.test', 'a@video.test:443', 'video.test/x:443']) assert.equal((await ham(c, d)).ma, 400, d);
  for (const l of ['/quan-tri', 'ftp://video.test/', 'file:///etc/passwd']) assert.equal((await lay(c, l)).ma, 400, l);
  assert.deepEqual(c.noi, []);
  const { cong } = c;
  await c.dong();
  await assert.rejects(new Promise((ok, hong) => net.connect(cong, '127.0.0.1').on('connect', ok).on('error', hong)), /ECONNREFUSED/);
});

test('tham số yt-dlp: mật khẩu nằm trong tệp 0600, không trên dòng lệnh; lọc giao thức mọi vế -f', async () => {
  const c = await mo();
  const { thamSo, don } = thamSoCong(c, TAM);
  const tep = thamSo[thamSo.indexOf('--config-locations') + 1]!;
  assert.equal(statSync(tep).mode & 0o777, 0o600);
  assert.equal(readFileSync(tep, 'utf8'), `--proxy ${c.url}\n`);
  assert.ok(!thamSo.join(' ').includes(new URL(c.url).password));
  don(); assert.ok(!existsSync(tep));
  assert.equal(locDinhDang('a+b/c').split('[protocol~=').length, 4);
  await c.dong();
});

test('ffmpeg (đường lùi HLS của yt-dlp) theo http_proxy có mật khẩu: danh sách phát dẫn vào nội bộ bị chặn', { skip: spawnSync('ffmpeg', ['-version']).status !== 0 }, async () => {
  const c = await mo(); const truoc = toi.length;
  const chay = (vao: string) => new Promise<string>((ok) => {
    const p = spawn('ffmpeg', ['-nostdin', '-loglevel', 'debug', '-i', vao, '-f', 'null', '-'], { env: { PATH: process.env.PATH, http_proxy: c.url } });
    let s = ''; p.stderr.on('data', (b) => { s += b; }); p.on('close', () => ok(s));
  });
  await chay('http://video.test/ff.mp4');
  assert.ok(toi.slice(truoc).includes('video.test/ff.mp4'), 'ffmpeg phải tới được web công khai QUA cổng');
  await chay('http://127.0.0.1/ff'); await chay('https://xau.test/ff');
  assert.deepEqual(c.chan.map((x) => x.ten), ['127.0.0.1', 'xau.test']);
  assert.equal(toi.filter((x) => x.startsWith('127.0.0.1')).length, 0);
  await c.dong();
});

// ─── Trạm (tram.mts) với yt-dlp giả ────────────────────────────────────────

/** yt-dlp giả: đọc --proxy từ tệp cấu hình, tải link cuối dòng lệnh qua đó, ghi lại môi trường + tham số. */
const GIA = path.join(TAM, 'yt-dlp-gia');
writeFileSync(GIA, `#!/usr/bin/env node
const fs=require('fs'),http=require('http'),a=process.argv.slice(2),d=a[a.indexOf('--config-locations')+1];
fs.writeFileSync(${JSON.stringify(path.join(TAM, 'da-chay.json'))},JSON.stringify({a,env:Object.keys(process.env)}));
const p=new URL(fs.readFileSync(d,'utf8').trim().split(' ')[1]);
http.get({host:p.hostname,port:p.port,path:a.at(-1),headers:{'proxy-authorization':'Basic '+Buffer.from(p.username+':'+p.password).toString('base64')}},(r)=>{r.resume();
 if(r.statusCode!==200){console.error('ERROR: proxy '+r.statusCode);process.exit(1)} fs.writeFileSync('vao.mp4','x');});
`);
chmodSync(GIA, 0o755);
process.env.LT_API = `http://127.0.0.1:${CONG_WEB}`; process.env.LT_TOKEN = 'thu'; process.env.LT_LAM = path.join(TAM, 'lam'); process.env.LT_YTDLP = GIA; process.env.LT_GPU = 'local';
process.env.NO_PROXY = '*';
// Nạp lúc cần, KHÔNG `await` ở giữa tệp: bài khai trước chạy hết trong lúc chờ ⇒ `test.after` dọn TAM sớm (WEB-102).
const nap = async () => (await import('./tram.mts'))._chiDeThu;
const DA_CHAY = path.join(TAM, 'da-chay.json');
const layVideo = (url: string) => {
  const LAM = mkdtempSync(path.join(TAM, 'viec-')); rmSync(DA_CHAY, { force: true });
  return nap().then((t) => t.layVideo({ job: { id: 'v', url } } as never, LAM)).then(() => 'OK', (e: Error) => e.message);
};

test('trạm: link nội bộ bị từ chối trước khi gọi yt-dlp', async () => {
  for (const l of ['http://127.0.0.1:3000/', 'http://0x7f000001/', 'http://localhost./']) {
    assert.match(await layVideo(l), /mạng nội bộ/); assert.ok(!existsSync(DA_CHAY));
  }
});

test('trạm: yt-dlp chỉ chạy kèm cổng, môi trường sạch biến proxy, tệp mật khẩu bị xoá', async () => {
  // IP công khai thật nhưng cổng lạ không được phép ⇒ cổng lọc trả lời ngay, không có gói nào ra mạng.
  assert.match(await layVideo('http://93.184.216.34:81/v.mp4'), /cổng lạ/);
  const d = JSON.parse(readFileSync(DA_CHAY, 'utf8')) as { a: string[]; env: string[] };
  assert.equal(d.a[0], '--ignore-config'); assert.equal(d.a.at(-2), '--');
  assert.deepEqual(d.env.filter((x) => /^[a-z]+_proxy$/i.test(x)), []);
  assert.deepEqual(readdirSync(TAM).filter((x) => x.startsWith('viec-')).flatMap((x) => readdirSync(path.join(TAM, x))).filter((x) => x.includes('cong-loc')), []);
});

test('trạm: cổng không mở được ⇒ KHÔNG tải (fail-closed)', async (tt) => {
  tt.mock.method(net.Server.prototype, 'listen', function (this: net.Server) { queueMicrotask(() => this.emit('error', new Error('EADDRNOTAVAIL'))); return this; });
  assert.match(await layVideo('http://93.184.216.34/v.mp4'), /không mở được cổng lọc/);
  assert.ok(!existsSync(DA_CHAY));
});

test('máy GPU: mã gửi sang chạy bằng node trần, chặn nội bộ và báo lý do; gọi thiếu lệnh ⇒ không chạy gì', async () => {
  const t = await nap();
  const R = path.join(TAM, 'gpu'); mkdirSync(R, { recursive: true }); rmSync(DA_CHAY, { force: true });
  // `npm test` đặt NODE_OPTIONS=--import=./scripts/… (đường tương đối): cwd khác là node con chết trước khi chạy, mà mã thoát cũng 1.
  const env = { ...process.env, NODE_OPTIONS: '' };
  assert.equal(spawnSync('bash', ['-c', t.congLocChoMayGpu()], { cwd: R }).status, 0);
  const r = spawnSync('node', ['congLoc.mjs', 'chay', 'http://127.0.0.1/', '--', GIA, '--', 'http://127.0.0.1/'], { cwd: R, encoding: 'utf8', env });
  assert.equal(r.status, 1, r.stderr); assert.ok(existsSync(DA_CHAY));
  assert.deepEqual(docDauChan(r.stderr), [{ ten: '127.0.0.1', cong: 80, lyDo: 'NOI_BO' }]);
  assert.deepEqual(readdirSync(R).sort(), ['congLoc.mjs', 'diaChiMang.mjs']);
  assert.equal(spawnSync('node', ['congLoc.mjs', 'chay', 'http://x/'], { cwd: R, env }).status, 2);
});
