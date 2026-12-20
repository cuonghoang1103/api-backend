#!/usr/bin/env node
/**
 * Đăng / gỡ một video "Khám phá cùng CuongMini" — ghi `content/kham-pha/da-ra.mjs` (lớp "đã ra mắt").
 *
 *   node scripts/kham-pha-dang.mjs --liet-ke                       # mọi chủ đề + trạng thái
 *   node scripts/kham-pha-dang.mjs <slug> --youtube <link|id>      # ra mắt bằng video YouTube
 *   node scripts/kham-pha-dang.mjs <slug> --video <url-mp4-R2>     # ra mắt bằng mp4 trên media.cuongthai.com
 *        [--bia <url-ảnh-R2>] [--phu-de <url-vtt-R2>] [--thoi-luong 13:05|785] [--ngay 2026-12-22]
 *   node scripts/kham-pha-dang.mjs <slug> --go                     # gỡ khỏi "đã ra mắt" (về Sắp ra mắt)
 *
 * Sau đó: `npx tsx --test src/services/khamPha/khamPha.test.ts` (phải xanh) ⇒ commit `content/kham-pha/da-ra.mjs`
 * ⇒ deploy như thường. Không có bảng DB — tệp đi theo ảnh Docker cùng `content/`.
 *
 * ⚠️ URL media.cuongthai.com CHỈ ghi khi tệp ĐÃ nằm trên R2: CDN cache cả 404 (script này cố ý KHÔNG GET thử URL đó).
 * Chương: giữ dàn ý trong tệp chủ đề; khai `--thoi-luong` ngắn hơn dàn ý thì script tự bỏ chương vượt quá (và báo).
 * Mốc chương THẬT khác dàn ý ⇒ sửa tay mảng "chuong" của slug đó trong da-ra.mjs ([{ "t": giây, "ten": "…" }], t đầu = 0).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TEP_DA_RA = path.join(GOC, 'content/kham-pha/da-ra.mjs');
const TEP_INDEX = path.join(GOC, 'content/kham-pha/index.mjs');
const CDN = 'https://media.cuongthai.com/';

const args = process.argv.slice(2);
const lay = (ten) => { const i = args.indexOf(ten); return i >= 0 ? args[i + 1] : undefined; };
const co = (ten) => args.includes(ten);

function trogiup(ma = 0) {
  const dau = fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0];
  console.log(dau.replace(/^#!.*\n\/\*\*\n?/, '').replace(/^ \* ?/gm, ''));
  process.exit(ma);
}

function youtubeId(s) {
  if (!s) return undefined;
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(s);
  return m ? m[1] : undefined;
}

function giay(s) {
  if (!s) return undefined;
  if (/^\d+$/.test(s)) return Number(s);
  const p = s.split(':').map(Number);
  if (p.some((x) => !Number.isFinite(x))) return NaN;
  return p.reduce((a, b) => a * 60 + b, 0);
}

const bust = `?t=${Date.now()}`;
const { video } = (await import(pathToFileURL(TEP_INDEX).href + bust)).default;
const daRa = { ...(await import(pathToFileURL(TEP_DA_RA).href + bust)).default };

if (co('--help') || co('-h') || !args.length) trogiup(0);

if (co('--liet-ke')) {
  for (const v of video) {
    const o = daRa[v.slug];
    const trang = o?.videoUrl ? 'R2     ' : o?.youtubeId ? 'YouTube' : 'sắp ra ';
    console.log(`${String(v.so).padStart(3)}  ${trang}  ${v.slug}  —  ${v.tieuDe}`);
  }
  process.exit(0);
}

const slug = args[0];
const chuDe = video.find((v) => v.slug === slug);
if (!chuDe) {
  console.error(`✗ Không có chủ đề slug "${slug}". Xem danh sách: node scripts/kham-pha-dang.mjs --liet-ke`);
  process.exit(1);
}

if (co('--go')) {
  delete daRa[slug];
} else {
  const o = { ...(daRa[slug] ?? {}) };
  const yt = lay('--youtube');
  const mp4 = lay('--video');
  const bia = lay('--bia');
  const phuDe = lay('--phu-de');
  const tl = giay(lay('--thoi-luong'));
  const d = new Date();
  const ngay = lay('--ngay') ?? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) { console.error('✗ --ngay phải dạng YYYY-MM-DD'); process.exit(1); }

  if (!yt && !mp4 && !o.videoUrl && !o.youtubeId && !bia) {
    console.error('✗ Cần --youtube <link> hoặc --video <url-mp4> (hoặc chỉ --bia để gắn ảnh bìa trước).');
    process.exit(1);
  }
  if (yt) {
    const id = youtubeId(yt);
    if (!id) { console.error(`✗ "${yt}" không phải link/id YouTube.`); process.exit(1); }
    o.youtubeId = id;
  }
  for (const [ten, gt, truong] of [['--video', mp4, 'videoUrl'], ['--bia', bia, 'anhBia'], ['--phu-de', phuDe, 'phuDeUrl']]) {
    if (!gt) continue;
    if (!gt.startsWith(CDN) || /\s/.test(gt)) { console.error(`✗ ${ten} phải là URL trên ${CDN}`); process.exit(1); }
    o[truong] = gt;
  }
  if (tl !== undefined) {
    if (!Number.isFinite(tl) || tl < 60 || tl > 3600) { console.error('✗ --thoi-luong phải trong 1:00–60:00'); process.exit(1); }
    o.thoiLuong = tl;
    const nguon = o.chuong ?? chuDe.chuong;
    const vuot = nguon.filter((c) => c.t >= tl);
    if (vuot.length) {
      o.chuong = nguon.filter((c) => c.t < tl);
      console.warn(`⚠ Bỏ ${vuot.length} chương có mốc ≥ ${tl}s (${vuot.map((c) => c.ten).join('; ')}). Mốc thật khác dàn ý ⇒ sửa "chuong" trong da-ra.mjs.`);
    }
  }
  if (o.videoUrl || o.youtubeId) o.ngayRa = o.ngayRa && !lay('--ngay') ? o.ngayRa : ngay;
  daRa[slug] = o;
}

/* Ghi lại CẢ tệp, giữ nguyên chú thích đầu tệp (mọi thứ trước `export default`). */
const cu = fs.readFileSync(TEP_DA_RA, 'utf8');
const dau = cu.slice(0, cu.indexOf('export default'));
const sapXep = Object.fromEntries(Object.entries(daRa).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(TEP_DA_RA, `${dau}export default ${JSON.stringify(sapXep, null, 2)};\n`);

const o = daRa[slug];
console.log(co('--go')
  ? `✓ Đã gỡ "${slug}" — về Sắp ra mắt.`
  : `✓ ${slug}: ${o.videoUrl ? 'mp4 R2' : o.youtubeId ? `YouTube ${o.youtubeId}` : 'chỉ ảnh bìa (vẫn Sắp ra mắt)'}${o.ngayRa ? ` · ra mắt ${o.ngayRa}` : ''}`);
console.log('  Tiếp: npx tsx --test src/services/khamPha/khamPha.test.ts  ⇒  git add content/kham-pha/da-ra.mjs && git commit  ⇒  deploy.');
console.log(`  Xem thử: https://cuongthai.com/kham-pha/${slug}`);
