/**
 * Hai giao thức riêng:
 *   • `ctlt://app/…`              — gói giao diện đã dựng (bản đóng gói). Có CSP chặt.
 *   • `ctlt-media://thu-vien/<mục>/<tệp>` — video/phụ đề trong thư viện, cho thẻ <video>.
 *
 * `ctlt-media` TỰ phục vụ tệp với Range đúng chuẩn (206 + Content-Range + Content-Length + Accept-Ranges), đọc
 * bằng luồng (không nạp cả tệp vào RAM). KHÔNG dùng `net.fetch(file://…)`: ở Electron 33 nó cắt byte theo Range
 * nhưng trả 200 trần ⇒ Chromium coi video là không tua được (lỗi 14/12/2026 — docs/so-loi.md). Mọi đường dẫn được
 * resolve rồi ĐỐI CHIẾU với gốc — `ctlt-media://thu-vien/..%2F..%2Fetc/passwd` bị chặn.
 */
import { net, protocol } from 'electron';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { phanTichRange } from '../shared/range';
import { duongDanTep } from './thuVien';

const MIME: Record<string, string> = {
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', mkv: 'video/x-matroska',
  srt: 'text/plain; charset=utf-8', vtt: 'text/vtt; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml',
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac', opus: 'audio/ogg',
  ttf: 'font/ttf', otf: 'font/otf', woff2: 'font/woff2',
};

/** Trả một tệp trên đĩa như máy chủ HTTP tử tế: 200 (cả tệp) / 206 (một khoảng) / 416 (khoảng sai). */
export async function traTep(p: string, range: string | null, them: Record<string, string> = {}): Promise<Response> {
  let st: fs.Stats;
  try { st = await fsp.stat(p); } catch { return new Response('Not found', { status: 404 }); }
  if (!st.isFile()) return new Response('Not found', { status: 404 });
  const kich = st.size;
  const h: Record<string, string> = {
    'Content-Type': MIME[path.extname(p).slice(1).toLowerCase()] ?? 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    'Last-Modified': st.mtime.toUTCString(),
    ...them,
  };
  const k = phanTichRange(range, kich);
  if (k === 'khong-hop') return new Response(null, { status: 416, headers: { ...h, 'Content-Range': `bytes */${kich}` } });
  const dau = k ? k.dau : 0;
  const cuoi = k ? k.cuoi : kich - 1;
  const dai = kich === 0 ? 0 : cuoi - dau + 1;
  h['Content-Length'] = String(dai);
  if (k) h['Content-Range'] = `bytes ${dau}-${cuoi}/${kich}`;
  const than = dai === 0 ? null : (Readable.toWeb(fs.createReadStream(p, { start: dau, end: cuoi })) as unknown as ReadableStream<Uint8Array>);
  return new Response(than, { status: k ? 206 : 200, headers: h });
}

export const SCHEME_APP = 'ctlt';
export const SCHEME_MEDIA = 'ctlt-media';

export function dangKySchemeDacQuyen(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: SCHEME_APP, privileges: { standard: true, secure: true, supportFetchAPI: true } },
    { scheme: SCHEME_MEDIA, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
  ]);
}

export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  // blob: — texture NHÚNG trong mô hình .glb (GLTFLoader tạo blob: từ chính bộ nhớ của trang rồi giải mã); không mở đường ra mạng.
  `img-src 'self' data: blob: ${SCHEME_MEDIA}:`,
  `media-src ${SCHEME_MEDIA}:`,
  `font-src 'self' ${SCHEME_MEDIA}:`,
  // fetch() đọc tệp kho (shader GL) + ảnh lớp (giải mã sticker động) qua giao thức media của app — vẫn chỉ tệp main cho phép.
  `connect-src 'self' blob: ${SCHEME_MEDIA}:`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
].join('; ');

export function phucVuGiaoDien(thuMucGiaoDien: string): void {
  const goc = path.resolve(thuMucGiaoDien);
  protocol.handle(SCHEME_APP, async (req) => {
    const u = new URL(req.url);
    if (u.host !== 'app') return new Response('Not found', { status: 404 });
    const tuongDoi = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const p = path.resolve(goc, path.extname(tuongDoi) ? tuongDoi : 'index.html');
    if (p !== goc && !p.startsWith(goc + path.sep)) return new Response('Forbidden', { status: 403 });
    const r = await net.fetch(pathToFileURL(p).toString());
    const h = new Headers(r.headers);
    if (p.endsWith('.html')) h.set('Content-Security-Policy', CSP);
    h.set('X-Content-Type-Options', 'nosniff');
    return new Response(r.body, { status: r.status, headers: h });
  });
}

export function phucVuMedia(
  layGoc: () => string,
  ngheThu: (id: string, range: string | null) => Promise<Response>,
  thuMucAnhNho: () => string,
  thuMucTuLieu: () => string,
  tepTrongKho: (rel: string) => Promise<string | null>,
): void {
  protocol.handle(SCHEME_MEDIA, async (req) => {
    const u = new URL(req.url);
    if (u.host === 'nghe-thu') {
      // Nhạc nền nghe thử: main tải hộ theo MÃ bài (không theo URL renderer đưa).
      const id = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
      if (!/^[A-Za-z0-9_.-]{1,64}$/.test(id)) return new Response('Bad request', { status: 400 });
      try { return await ngheThu(id, req.headers.get('range')); } catch { return new Response('Bad gateway', { status: 502 }); }
    }
    if (u.host === 'anh-nho') {
      // Ảnh thu nhỏ do main tạo: tên = sha1 hex, chỉ phục vụ trong thư mục bộ đệm.
      const ten = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
      if (!/^[a-f0-9]{40}\.jpg$/.test(ten)) return new Response('Bad request', { status: 400 });
      return traTep(path.join(thuMucAnhNho(), ten), req.headers.get('range'), { 'Cache-Control': 'max-age=31536000, immutable' });
    }
    if (u.host === 'tu-lieu') {
      // Proxy / dải ảnh do main tạo (tên = sha1 hex + đuôi cố định), chỉ trong thư mục tư liệu.
      const ten = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
      if (!/^[a-f0-9]{40}\.(proxy\.mp4|dai\.jpg|giong\.m4a|nhac\.m4a|nguoc\.mov|dung\.mp4)$/.test(ten)) return new Response('Bad request', { status: 400 });
      return traTep(path.join(thuMucTuLieu(), ten), req.headers.get('range'), { 'Cache-Control': 'max-age=31536000, immutable' });
    }
    if (u.host === 'kho') {
      // Kho CT Studio (chỉ đọc): ảnh xem trước, sticker, nhạc nghe thử, video lớp phủ, font — chỉ tệp nằm trong thư mục kho.
      const rel = u.pathname.split('/').filter(Boolean).map((x) => decodeURIComponent(x)).join('/');
      // .hdr = HDRI môi trường cho lớp 3D (HDRLoader của three.js đọc qua fetch) — đợt H2.
      if (!/\.(png|jpe?g|webp|gif|svg|mp3|wav|m4a|ogg|mp4|webm|ttf|otf|woff2|glsl|hdr|cube)$/i.test(rel)) return new Response('Forbidden', { status: 403 });
      const p = await tepTrongKho(rel);
      if (!p) return new Response('Not found', { status: 404 });
      return traTep(p, req.headers.get('range'), { 'Cache-Control': 'max-age=3600' });
    }
    if (u.host !== 'thu-vien') return new Response('Not found', { status: 404 });
    const phan = u.pathname.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
    if (phan.length !== 2) return new Response('Bad request', { status: 400 });
    const p = duongDanTep(layGoc(), phan[0], phan[1]);
    // Tệp tiếng mic rời nhập vào thư viện (I4 — đồng bộ theo sóng âm, thay tiếng camera) cũng phát được.
    if (!p || !/\.(mp4|m4v|webm|mkv|mov|srt|vtt|png|jpe?g|webp|m4a|mp3|wav|aac|flac|ogg|opus)$/i.test(p)) return new Response('Forbidden', { status: 403 });
    return traTep(p, req.headers.get('range'));
  });
}
