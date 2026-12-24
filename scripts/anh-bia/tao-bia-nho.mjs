#!/usr/bin/env node
/**
 * Tạo bản nhỏ (webp rộng 480 và 960) cho ảnh bìa khoá học, vì bìa gốc là PNG 1200 px mà thẻ chỉ hiện 142 px. Chạy trong container backend SAU khi deploy:
 *
 *   node scripts/anh-bia/tao-bia-nho.mjs --kho                 tải bìa về bộ nhớ, nén thử, in từng bìa và tổng dung lượng; KHÔNG ghi gì
 *   node scripts/anh-bia/tao-bia-nho.mjs --day --chi=postgresql   làm thử một bìa
 *   node scripts/anh-bia/tao-bia-nho.mjs --day                 đủ mọi bìa
 *   node scripts/anh-bia/tao-bia-nho.mjs --ra=/tmp/bia         ghi ra máy để xem bằng mắt, không cần khoá R2
 *   node scripts/anh-bia/tao-bia-nho.mjs --kiem                chạy ở MÁY PHÁT TRIỂN, sau --day: hỏi kho xem bản nhỏ nào đã có, ghi vào
 *                                                              frontend/src/lib/anhBiaNho.co.json rồi commit. Web chỉ xin bìa có trong danh sách đó.
 *
 * THỨ TỰ BẮT BUỘC: --day trước, --kiem sau, deploy web cuối. Web mà xin ảnh chưa có thì CDN nhớ luôn 404 hơn nửa ngày. --kiem chỉ dùng HEAD (CDN không nhớ).
 *
 * Chỉ THÊM tệp vào images/bia-nho/v1/; đã có thì bỏ qua; không xoá, không ghi đè, không đụng bìa gốc. Chạy lại bao nhiêu lần cũng được; thêm khoá mới hoặc
 * thay bìa (?v= mới) thì chạy lại cả hai bước. Chưa có trong danh sách thì web dùng bìa gốc. Danh sách bìa lấy từ API công khai của chính web (đổi bằng --goc=).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { KHO, docThamSo, gomBia, kb, lapViec, maBia, mb } from './keHoach.mjs';

const thoat = (loi) => { console.error(loi); process.exit(1); };
let ts; try { ts = docThamSo(process.argv.slice(2)); } catch (e) { thoat(e.message); }
let r2 = null; if (ts.che === 'day') {
  try { r2 = await import('../../dist/config/r2.js'); } catch (e) { thoat(`Không nạp được bản dựng dist/: ${e.message}`); }
  const { config } = await import('../../dist/config/env.js'); if (!config.r2.enabled) thoat('R2 chưa bật ở máy này. Chưa làm gì.');
}
const lay = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(30_000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; };
const GOC = ts.goc ? [ts.goc] : [`http://127.0.0.1:${process.env.PORT || 3001}`, 'https://cuongthai.com']; let dl = null;
for (const g of GOC) { try { dl = await (await lay(`${g}/api/v1/courses/chuong-trinh`)).json(); if (dl?.data) break; } catch { /* thử nơi kế tiếp */ } } if (!dl?.data) thoat('Không đọc được danh sách khoá học.');
const { viec, bo } = lapViec(gomBia(dl.data), ts.chi); console.log(`${viec.length} bìa cần bản nhỏ, ${bo.length} bìa bỏ qua (đã nhỏ sẵn hoặc không thuộc thư mục bìa khoá).`);

if (ts.che === 'kiem') {
  const co = []; const thieu = []; const hang = [...viec];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let v = hang.shift(); v; v = hang.shift()) { const ok = await Promise.all(v.tep.map(async (t) => { const r = await fetch(`https://media.cuongthai.com/${t.key}`, { method: 'HEAD', signal: AbortSignal.timeout(20_000) }).catch(() => null); return !!r?.ok && r.headers.get('content-type') === 'image/webp' && Number(r.headers.get('content-length')) > 500; })); (ok.every(Boolean) ? co : thieu).push(maBia(v.url)); } }));
  const f = new URL('../../frontend/src/lib/anhBiaNho.co.json', import.meta.url); if (ts.chi) thoat('--kiem phải xét đủ mọi bìa, bỏ --chi.'); await writeFile(f, `${JSON.stringify(co.sort(), null, 1)}\n`);
  console.log(`Đã có đủ hai cỡ: ${co.length} bìa, ghi vào frontend/src/lib/anhBiaNho.co.json. Thiếu: ${thieu.length}${thieu.length ? ` (${thieu.slice(0, 12).join(', ')}${thieu.length > 12 ? '…' : ''})` : ''}.`); process.exit(0);
}
const tong = { goc: 0, 480: 0, 960: 0 }; let moi = 0; let coSan = 0; const hong = [];
/** Chữ trên bìa phải nét: Lanczos, giữ màu đầy đủ cho mép chữ (smartSubsample), chất lượng 92, thấp hơn thì nền chuyển màu bị phân mảng. */
export const nen = (buf, rong) => sharp(buf).resize({ width: rong, withoutEnlargement: true, kernel: 'lanczos3' }).webp({ quality: 92, smartSubsample: true, effort: 6 }).toBuffer();
async function lam(v) {
  if (r2) { const co = await Promise.all(v.tep.map((t) => r2.objectExists(t.key))); if (co.every(Boolean)) { coSan += 2; return; } }
  const buf = Buffer.from(await (await lay(v.url)).arrayBuffer()); tong.goc += buf.length; const dong = [];
  for (const t of v.tep) {
    if (!t.key.startsWith(KHO)) throw new Error(`Tên tệp ra ngoài ${KHO}`); const b = await nen(buf, t.rong); tong[t.rong] += b.length; dong.push(`${t.rong}: ${kb(b.length)}`);
    if (ts.che === 'ra') { const f = path.join(ts.ra, t.key.slice(KHO.length)); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, b); moi += 1; }
    if (r2) { if (await r2.objectExists(t.key)) { coSan += 1; continue; } await r2.putObject(t.key, b, 'image/webp'); moi += 1; }
  }
  console.log(`${kb(buf.length).padStart(7)} → ${dong.join('  ')}  ${v.url.replace(/^.*course-covers\//, '')}`);
}
const hang = [...viec]; await Promise.all(Array.from({ length: 3 }, async () => { for (let v = hang.shift(); v; v = hang.shift()) { try { await lam(v); } catch (e) { hong.push(v.url); console.error(`HỎNG ${v.url}: ${e.message}`); } } }));
console.log(`\nBìa gốc ${mb(tong.goc)} → bản 480: ${mb(tong[480])}, bản 960: ${mb(tong[960])}. ${ts.che === 'kho' ? 'Chưa ghi gì.' : `Ghi mới ${moi} tệp, có sẵn ${coSan}.`}${hong.length ? ` HỎNG ${hong.length} bìa, chạy lại lệnh này để làm nốt.` : ''}`);
process.exit(hong.length ? 1 : 0);
