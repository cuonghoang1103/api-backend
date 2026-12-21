/**
 * CỔNG LỌC cho yt-dlp (22/12/2026) — chặn link lồng tiếng dẫn trạm vào mạng nội bộ (SSRF).
 *
 * Proxy HTTP + CONNECT nhỏ, nghe 127.0.0.1 cổng ngẫu nhiên, sống đúng bằng một lượt tải, bắt buộc mật khẩu ngẫu nhiên.
 * MỖI kết nối (nên mỗi bước chuyển hướng, mỗi mảnh HLS): tự phân giải tên miền → mọi địa chỉ phải công khai → nối ĐÚNG
 * địa chỉ vừa kiểm, không phân giải lần hai (chống DNS rebinding). Chặn cả dải mạng của chính các card máy này: thiết bị
 * trong nhà có thể mang IPv6 "công khai".
 *
 * Trạm gọi `moCongLoc` ngay trong tiến trình. Máy GPU chạy cùng mã này như lệnh bọc (trạm gỡ kiểu rồi gửi sang):
 *   node congLoc.mjs chay <link> -- <yt-dlp> <tham số…>
 * Cổng không mở được ⇒ yt-dlp KHÔNG được chạy.
 */
import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { realpathSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import type { Duplex } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { chuanTen, laIpNoiBo, LoiDiaChi, phanGiaiCongKhai, type PhanGiai } from './diaChiMang.ts';

const TOI_DA_KET_NOI = 64;
const HAN_NOI_MS = 15_000;
const HAN_IM_MS = 180_000;
/** CDN video công khai hay phát ở cổng lạ (Bilibili PCDN: :4483, :8082…). Địa chỉ vẫn phải công khai như mọi nơi khác. */
const CDN_CONG_LA = /\.(bilivideo\.(com|cn)|mountaintoys\.cn)$/;

export type LyDoChan = 'NOI_BO' | 'CONG' | 'TEN_MIEN' | 'KHONG_NOI_DUOC';
export interface LanChan { ten: string; cong: number; lyDo: LyDoChan }
export interface CongLoc { url: string; cong: number; chan: LanChan[]; dong: () => Promise<void> }
export interface TuyChonCong {
  /** Link của việc: cổng ghi rõ trong link (≥ 1024) được mở cho ĐÚNG tên máy đó. */
  link?: string;
  /** Chỉ dùng trong test: DNS giả, và chỗ nối thật thay cho địa chỉ đã kiểm. */
  phanGiai?: PhanGiai;
  noiDen?: (ip: string, cong: number) => { host: string; port: number };
}

class Chan extends Error {
  lyDo: LyDoChan;
  constructor(lyDo: LyDoChan) { super(lyDo); this.lyDo = lyDo; }
}

/** Các dải mạng máy này đang đứng trong đó (đọc lại mỗi lần: Wi-Fi/VPN đổi giữa chừng). */
function trongMangCuaMay(ip: string): boolean {
  const ho = net.isIPv4(ip) ? 'ipv4' : 'ipv6';
  const ds = new net.BlockList();
  for (const c of Object.values(os.networkInterfaces()).flat()) {
    const bit = Number(c?.cidr?.split('/')[1]);
    if (c && c.family.toLowerCase() === ho && bit > 0) ds.addSubnet(c.address, bit, ho);
  }
  return ds.check(ip, ho);
}

export async function moCongLoc(o: TuyChonCong = {}): Promise<CongLoc> {
  const matKhau = randomBytes(24).toString('hex');
  const mong = Buffer.from(`Basic ${Buffer.from(`lt:${matKhau}`).toString('base64')}`);
  const linkGoc = o.link ? new URL(o.link) : null;
  const chan: LanChan[] = [];
  const mo = new Set<Duplex>();
  let khach = 0;

  const duocVao = (h: http.IncomingHttpHeaders) => {
    const co = Buffer.from(h['proxy-authorization'] ?? '');
    return co.length === mong.length && timingSafeEqual(co, mong);
  };
  const congDuoc = (ten: string, cong: number) => cong === 80 || cong === 443
    || (cong >= 1024 && (CDN_CONG_LA.test(ten) || (!!linkGoc?.port && Number(linkGoc.port) === cong && chuanTen(linkGoc.hostname) === ten)));

  /** Kiểm rồi nối. Thử lần lượt các địa chỉ ĐÃ KIỂM; không bao giờ đưa tên miền cho lớp dưới. */
  async function noi(tenTho: string, cong: number): Promise<net.Socket> {
    const ten = chuanTen(tenTho);
    const tuChoi = (lyDo: LyDoChan): never => { if (chan.length < 200) chan.push({ ten, cong, lyDo }); throw new Chan(lyDo); };
    let ds: string[] = [];
    try { ds = await phanGiaiCongKhai(ten, { phanGiai: o.phanGiai }); } catch (e) {
      tuChoi(e instanceof LoiDiaChi && e.ma === 'NOI_BO' ? 'NOI_BO' : 'TEN_MIEN');
    }
    if (ds.some((ip) => laIpNoiBo(ip) || trongMangCuaMay(ip))) tuChoi('NOI_BO');
    if (!congDuoc(ten, cong)) tuChoi('CONG');
    for (const ip of ds.slice(0, 4)) {
      const s = await new Promise<net.Socket | null>((ok) => {
        const k = net.connect({ ...(o.noiDen?.(ip, cong) ?? { host: ip, port: cong }), noDelay: true });
        const hen = setTimeout(() => k.destroy(new Error('timeout')), HAN_NOI_MS);
        k.once('connect', () => { clearTimeout(hen); k.removeAllListeners('error'); ok(k); });
        k.once('error', () => { clearTimeout(hen); ok(null); });
        k.once('close', () => { clearTimeout(hen); ok(null); });
      });
      if (s) {
        s.setTimeout(HAN_IM_MS, () => s.destroy());
        s.on('error', () => s.destroy());
        mo.add(s); s.once('close', () => mo.delete(s));
        return s;
      }
    }
    return tuChoi('KHONG_NOI_DUOC');
  }
  const maCua = (e: unknown) => (e instanceof Chan && (e.lyDo === 'NOI_BO' || e.lyDo === 'CONG') ? 403 : 502);
  const DOI_MAT_KHAU = { 'proxy-authenticate': 'Basic realm="cong-loc"', 'content-length': '0' };

  // http:// thường — yêu cầu dạng `GET http://ten/duong`. Mỗi yêu cầu một kết nối mới (không dùng lại ⇒ luôn được kiểm).
  const sv = http.createServer((q, r) => void (async () => {
    if (!duocVao(q.headers)) { r.writeHead(407, DOI_MAT_KHAU).end(); q.resume(); return; }
    let u: URL;
    try { u = new URL(q.url ?? ''); } catch { r.writeHead(400).end(); return; }
    if (u.protocol !== 'http:') { r.writeHead(400).end(); return; }
    let s: net.Socket;
    try { s = await noi(u.hostname, Number(u.port || 80)); } catch (e) { r.writeHead(maCua(e), { 'content-type': 'text/plain' }).end(`cong-loc: ${(e as Error).message}`); return; }
    const dau: http.OutgoingHttpHeaders = { ...q.headers, host: u.host, connection: 'close' };
    for (const k of ['proxy-authorization', 'proxy-connection', 'keep-alive', 'te', 'trailer', 'upgrade']) delete dau[k];
    const ra = http.request({ method: q.method, path: u.pathname + u.search, headers: dau, createConnection: () => s, setHost: false }, (t) => {
      const h = { ...t.headers };
      for (const k of ['connection', 'keep-alive', 'proxy-connection']) delete h[k];
      r.writeHead(t.statusCode ?? 502, h);
      t.pipe(r);
      t.on('error', () => r.destroy());
      t.on('aborted', () => r.destroy()); // nguồn đứt giữa chừng ⇒ máy khách phải thấy đứt, không phải "xong"
    });
    ra.on('error', () => { if (r.headersSent) r.destroy(); else r.writeHead(502).end(); });
    r.on('close', () => { ra.destroy(); s.destroy(); });
    q.pipe(ra);
  })().catch(() => r.destroy()));

  // https:// (và mọi thứ yt-dlp/ffmpeg bọc TLS) — đường hầm CONNECT.
  sv.on('connect', (q: http.IncomingMessage, k: Duplex, dau: Buffer) => void (async () => {
    k.on('error', () => k.destroy());
    const tra = (ma: number, them = '') => k.end(`HTTP/1.1 ${ma} ${http.STATUS_CODES[ma]}\r\n${them}Content-Length: 0\r\nConnection: close\r\n\r\n`);
    if (!duocVao(q.headers)) return tra(407, `Proxy-Authenticate: ${DOI_MAT_KHAU['proxy-authenticate']}\r\n`);
    let u: URL;
    try { u = new URL(`http://${q.url}`); } catch { return tra(400); }
    if (u.pathname !== '/' || u.search || u.username || u.password || !/:\d+$/.test(q.url ?? '')) return tra(400);
    let s: net.Socket;
    try { s = await noi(u.hostname, Number(u.port || 80)); } catch (e) { return tra(maCua(e)); }
    if (k.destroyed) return s.destroy();
    k.write('HTTP/1.1 200 Connection Established\r\n\r\n');
    if (dau.length) s.write(dau);
    s.pipe(k); k.pipe(s);
    s.once('close', () => k.destroy());
    k.once('close', () => s.destroy());
  })().catch(() => k.destroy()));
  sv.on('upgrade', (_q, k) => k.destroy()); // ws:// không cần cho việc tải video
  sv.on('clientError', (_e, k) => k.destroy());
  sv.on('connection', (k) => {
    if (khach >= TOI_DA_KET_NOI) { k.destroy(); return; }
    khach++;
    mo.add(k); k.once('close', () => { khach--; mo.delete(k); });
  });

  const cong: CongLoc = {
    url: '', cong: 0, chan,
    dong: () => new Promise<void>((ok) => { sv.close(() => ok()); for (const k of mo) k.destroy(); }),
  };
  await new Promise<void>((ok, hong) => { sv.once('error', hong); sv.listen({ host: '127.0.0.1', port: 0 }, ok); });
  sv.on('error', () => {});
  cong.cong = (sv.address() as net.AddressInfo).port;
  cong.url = `http://lt:${matKhau}@127.0.0.1:${cong.cong}`;
  return cong;
}

// ─── Khoá yt-dlp vào cổng ──────────────────────────────────────────────────

/** Biến proxy có sẵn trong môi trường (nhất là no_proxy) có thể mở đường vòng ⇒ xoá hết trước khi chạy yt-dlp. */
export const BIEN_PROXY = ['http_proxy', 'https_proxy', 'all_proxy', 'no_proxy', 'ftp_proxy', 'rtmp_proxy', 'socks_proxy']
  .flatMap((b) => [b, b.toUpperCase()]);

/** Chỉ các giao thức đi qua HTTP(S). rtmp/rtsp/mms/websocket… mở socket thẳng, không biết proxy ⇒ không bao giờ chọn. */
const GIAO_THUC = `[protocol~='^(https?|m3u8|m3u8_native|http_dash_segments|http_dash_segments_generator|ism|f4m)$']`;
/** Gắn bộ lọc giao thức vào TỪNG luồng của biểu thức `-f` (`a+b/c` ⇒ mọi vế). */
export const locDinhDang = (f: string) => f.split('/').map((v) => v.split('+').map((x) => x + GIAO_THUC).join('+')).join('/');

/**
 * Ghi địa chỉ cổng (có mật khẩu) vào tệp cấu hình 0600 thay vì dòng lệnh — `ps` của người khác trên máy không đọc được.
 * `--ignore-config` + đúng một `--config-locations` ⇒ cấu hình riêng của máy (có thể đặt proxy/downloader khác) bị bỏ qua.
 * `--downloader native` ⇒ yt-dlp tự tải; ffmpeg chỉ còn là đường lùi của HLS, và khi đó yt-dlp tự đặt http_proxy cho nó.
 */
export function thamSoCong(cong: CongLoc, thuMuc: string): { thamSo: string[]; don: () => void } {
  const tep = path.join(thuMuc, `.cong-loc-${cong.cong}.conf`);
  writeFileSync(tep, `--proxy ${cong.url}\n`, { mode: 0o600 });
  return { thamSo: ['--ignore-config', '--config-locations', tep, '--downloader', 'native'], don: () => rmSync(tep, { force: true }) };
}

/** Câu báo cho người dùng khi lượt tải hỏng VÌ cổng; null ⇒ hỏng vì chuyện khác. */
export function loiTuCong(chan: LanChan[]): { noiBo: boolean; loi: string } | null {
  const nb = chan.find((c) => c.lyDo === 'NOI_BO');
  // Câu này cố ý KHÔNG gợi ý "tải trên máy bạn": app thấy cụm đó sẽ mời tải chính link nội bộ ấy.
  if (nb) return { noiBo: true, loi: `Link này (hoặc trang nó chuyển hướng tới) trỏ vào địa chỉ mạng nội bộ (${nb.ten}) nên trạm từ chối vì an toàn. Hãy dùng link video công khai.` };
  const c = chan.find((x) => x.lyDo === 'CONG');
  if (c) return { noiBo: false, loi: `Trạm không tải được link này: máy chủ video dùng cổng lạ (${c.ten}:${c.cong}), trạm chỉ mở cổng web thường. Hãy tải video trên máy bạn rồi kéo vào app.` };
  return null;
}

// ─── Lệnh bọc (máy GPU) ────────────────────────────────────────────────────

/** Dòng máy đọc trên stderr để trạm biết lượt tải ở máy GPU hỏng vì cổng. */
export const DAU_CHAN = 'CONG-LOC:';
export const docDauChan = (s: string): LanChan[] => s.split('\n').filter((l) => l.startsWith(DAU_CHAN)).flatMap((l) => {
  try { return JSON.parse(l.slice(DAU_CHAN.length)) as LanChan[]; } catch { return []; }
});

async function chayBoc(link: string, lenh: string[]): Promise<number> {
  const cong = await moCongLoc({ link });
  const { thamSo, don } = thamSoCong(cong, process.cwd());
  try {
    const env = { ...process.env };
    for (const b of BIEN_PROXY) delete env[b];
    const ma = await new Promise<number>((ok, hong) => {
      const p = spawn(lenh[0]!, [...thamSo, ...lenh.slice(1)], { env, stdio: ['ignore', 'inherit', 'inherit'] });
      for (const t of ['SIGTERM', 'SIGINT', 'SIGHUP'] as const) process.on(t, () => p.kill(t));
      p.on('error', hong);
      p.on('close', (c) => ok(c ?? 1));
    });
    if (cong.chan.length) process.stderr.write(`\n${DAU_CHAN}${JSON.stringify(cong.chan.slice(0, 10))}\n`);
    return ma;
  } finally { don(); await cong.dong(); }
}

if (process.argv[1] && process.argv[2] === 'chay' && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const [link, gach, ...lenh] = process.argv.slice(3);
  if (!link || gach !== '--' || !lenh.length) { process.stderr.write('dùng: congLoc chay <link> -- <yt-dlp> …\n'); process.exit(2); }
  try { process.exit(await chayBoc(link, lenh)); } catch (e) { process.stderr.write(`cổng lọc không chạy được: ${(e as Error).message}\n`); process.exit(98); }
}
