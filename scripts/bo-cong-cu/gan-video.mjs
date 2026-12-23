/**
 * Gắn video bộ công cụ đã lên R2 vào content/bo-cong-cu/video.json. Chạy: node scripts/bo-cong-cu/gan-video.mjs
 * Đọc mọi thong-tin.json của "khoá" bo-cong-cu trong kho video (mã tập ở `slugWeb`: tool-0-1, tool-1-1 …).
 * Video ghép riêng của một khoá: slugWeb = "khoa/<slug khoá>", kèm `day` (những công cụ được cài trong video).
 * `day` của video nhóm lấy ở nhom-video.json (không khai thì là cả nhóm): dùng để không chiếu nhầm video sang khoá khác.
 * KHÔNG dùng xuat/gan-web.mts cho các tập này: bo-cong-cu không phải một khoá trên web.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const KHO = process.env.KHO_VIDEO || path.join(os.homedir(), 'Videos/CuongThai-KhoaHoc/bo-cong-cu');
const DICH = 'content/bo-cong-cu/video.json';
const nv = JSON.parse(fs.readFileSync('content/bo-cong-cu/nhom-video.json', 'utf8'));
const biet = new Map([[nv.chung.id, []], ...nv.nhom.map((n) => [n.id, n.day ?? n.congCu])]);
const video = JSON.parse(fs.readFileSync(DICH, 'utf8'));
let moi = 0;
for (const f of fs.existsSync(KHO) ? fs.readdirSync(KHO, { recursive: true }) : []) {
  if (path.basename(f) !== 'thong-tin.json') continue;
  const t = JSON.parse(fs.readFileSync(path.join(KHO, f), 'utf8'));
  if (!t.r2Url || t.boQuaWeb) continue;
  const rieng = /^khoa\/([a-z0-9-]+)$/.exec(t.slugWeb ?? '')?.[1];
  if (rieng) {
    if (!fs.existsSync(`content/bo-cong-cu/khoa/${rieng}.json`) || !t.day?.length) { console.error(`bỏ qua ${f}: khoá ${rieng} không có tệp, hoặc video không khai công cụ (day)`); continue; }
  } else if (!biet.has(t.slugWeb)) { console.error(`bỏ qua ${f}: mã "${t.slugWeb}" không có trong nhom-video.json`); continue; }
  if (!t.r2Url.startsWith('https://media.cuongthai.com/')) { console.error(`bỏ qua ${t.slugWeb}: ${t.r2Url} không ở media.cuongthai.com`); continue; }
  if (video[t.slugWeb]?.url === t.r2Url) continue;
  video[t.slugWeb] = { ...video[t.slugWeb], url: t.r2Url, giay: Math.round(t.thoiLuongGiay ?? 0), day: rieng ? t.day : biet.get(t.slugWeb) }; moi++;
}
const xep = Object.fromEntries(Object.entries(video).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
fs.writeFileSync(DICH, `${JSON.stringify(xep, null, 2).replace(/\[\s+((?:"[^"]+",?\s*)+)\]/g, (_, x) => `[${x.trim().replace(/\s*\n\s*/g, ' ')}]`)}\n`);
console.log(`gắn mới ${moi} · tổng ${Object.keys(xep).length}/${biet.size} tập có video`);
