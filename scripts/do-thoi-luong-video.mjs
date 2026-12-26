#!/usr/bin/env node
/**
 * Đo thời lượng mọi video mình làm (vi + en) trong content/course-videos/*.mjs và content/bo-cong-cu/video.json, ghi content/course-videos/_thoi-luong.json.
 *
 *   node scripts/do-thoi-luong-video.mjs                    # đo những video CHƯA có số (thường vài giây)
 *   node scripts/do-thoi-luong-video.mjs --khoa git         # chỉ một khoá
 *   node scripts/do-thoi-luong-video.mjs --kiem-lai         # hỏi lại kích thước/etag của MỌI tệp, tệp đổi thì đo lại
 *   node scripts/do-thoi-luong-video.mjs --chi-kiem         # không gọi mạng: liệt kê video chưa có số, thiếu ⇒ thoát 1
 *
 * CHỈ ĐỌC trên R2: HEAD + ffprobe đọc phần đầu tệp qua URL công khai, không tải cả tệp. Mặc định 4 luồng (`--luong`).
 * Tên tệp có mã băm nội dung thì đo một lần là xong; tên không có mã băm thì mỗi lượt đều hỏi lại etag.
 * Thoát 2 khi có tệp không đọc được — số của tệp đó để trống chứ không giữ số cũ.
 */
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { batThuong, docBoDem, ghiBoDem, khoaCoBam, khoaR2 } from './thoi-luong-video.lib.mjs';

const chay = promisify(execFile);
const args = process.argv.slice(2);
const co = (f) => args.includes(`--${f}`);
const lay = (f, mac) => { const i = args.indexOf(`--${f}`); return i >= 0 ? args[i + 1] : mac; };
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THU_MUC = path.resolve(lay('thu-muc', path.join(GOC, 'content/course-videos')));
const TEP = path.resolve(lay('ra', path.join(THU_MUC, '_thoi-luong.json')));
const LUONG = Math.min(8, Math.max(1, Number(lay('luong', 4)) || 4));
const MIEN = lay('mien', 'https://media.cuongthai.com').replace(/\/$/, '');

const canCo = new Map(); // khoá R2 → { url, bai[] }
// Video "Bộ công cụ" đứng đầu mỗi khoá nằm ở tệp riêng, không thuộc bản đồ khoá nào: bỏ sót là bài đó mang 0 giây và trang ghi thiếu video.
const TEP_CONG_CU = path.join(GOC, 'content/bo-cong-cu/video.json');
if (!lay('khoa') && !lay('thu-muc') && existsSync(TEP_CONG_CU)) {
  for (const [ma, v] of Object.entries(JSON.parse(readFileSync(TEP_CONG_CU, 'utf8')))) {
    const k = khoaR2(v?.url);
    if (k) canCo.set(k, { url: v.url, bai: [`bo-cong-cu/${ma}`] });
  }
}
for (const f of readdirSync(THU_MUC).filter((t) => t.endsWith('.mjs')).sort()) {
  const map = (await import(pathToFileURL(path.join(THU_MUC, f)).href)).default;
  if (lay('khoa') && map.courseSlug !== lay('khoa')) continue;
  for (const [slug, e] of Object.entries(map.lessons ?? {})) {
    for (const v of [e.vi, e.en]) {
      const k = khoaR2(v?.url);
      if (!k) continue;
      const m = canCo.get(k) ?? { url: /^https?:/i.test(v.url) ? v.url : `${MIEN}/${k}`, bai: [] };
      m.bai.push(`${map.courseSlug}/${slug}`);
      canCo.set(k, m);
    }
  }
}

const dem = docBoDem(TEP);
if (co('chi-kiem')) {
  const thieu = [...canCo].filter(([k]) => !dem[k]);
  thieu.slice(0, 20).forEach(([k, m]) => console.log(`  chưa đo: ${m.bai[0]} — ${k}`));
  console.log(`${canCo.size} video · ${thieu.length} chưa có thời lượng${thieu.length ? ' ⇒ chạy: node scripts/do-thoi-luong-video.mjs' : ''}`);
  process.exit(thieu.length ? 1 : 0);
}

async function thu3(viec) {
  for (let lan = 1; ; lan++) {
    try { return await viec(); } catch (e) { if (lan >= 3 || e.vinhVien) throw e; await new Promise((r) => setTimeout(r, 2000 * lan)); }
  }
}
async function hoiTep(url) {
  const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { vinhVien: r.status === 404 || r.status === 403 });
  return { kichThuoc: Number(r.headers.get('content-length')) || 0, etag: (r.headers.get('etag') ?? '').replace(/^W\/|"/g, '') };
}
async function doGiay(url) {
  const { stdout } = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url], { timeout: 90_000 })
    .catch((e) => { throw new Error(e.killed ? 'ffprobe quá 90 giây' : String(e.stderr || e.message).trim().split('\n').slice(-1)[0].replace(url, '').trim()); });
  const g = Number(stdout.trim());
  if (!Number.isFinite(g) || g <= 0) throw new Error('ffprobe không ra thời lượng');
  return Math.round(g);
}

const viec = [...canCo].filter(([k]) => !dem[k] || co('kiem-lai') || !khoaCoBam(k));
const hong = []; // tệp chết thật (404, rỗng, không có moov) nằm lại đây mỗi lượt chạy cho tới khi dựng lại video
let xong = 0; let doMoi = 0; let doi = 0;
async function tho() {
  for (let v = viec.shift(); v; v = viec.shift()) {
    const [k, m] = v;
    try {
      const h = await thu3(() => hoiTep(m.url));
      const cu = dem[k];
      if (!h.kichThuoc) throw Object.assign(new Error('tệp RỖNG (0 byte)'), { vinhVien: true });
      if (!cu || cu.etag !== h.etag || cu.kichThuoc !== h.kichThuoc) {
        const giay = await thu3(() => doGiay(m.url));
        dem[k] = { giay, ...h, do: new Date().toISOString().slice(0, 10) };
        if (cu) doi++; else doMoi++;
      }
    } catch (e) {
      // Mạng chập chờn thì giữ số đang có (tệp có thể vẫn y nguyên); tệp không còn thì bỏ số.
      if (e.vinhVien) delete dem[k];
      hong.push(`${m.bai[0]} — ${k} — ${String(e.message).split('\n')[0].slice(0, 120)}`);
    }
    if (++xong % 50 === 0) { ghiBoDem(TEP, dem); console.log(`  … ${xong} (còn ${viec.length}, hỏng ${hong.length})`); }
  }
}
await Promise.all(Array.from({ length: LUONG }, tho));
if (doMoi || doi || hong.length) ghiBoDem(TEP, dem);

const la = [...canCo].filter(([k]) => dem[k] && batThuong(dem[k].giay));
const coSo = [...canCo.keys()].filter((k) => dem[k]);
console.log(`${canCo.size} video · đo mới ${doMoi} · đo lại ${doi} · có số ${coSo.length} · hỏng ${hong.length}`);
console.log(`Tổng (mỗi tệp một lần): ${(coSo.reduce((t, k) => t + dem[k].giay, 0) / 3600).toFixed(1)} giờ`);
hong.forEach((h) => console.log(`  ✗ ${h}`));
la.forEach(([k, m]) => console.log(`  ? thời lượng lạ ${dem[k].giay}s: ${m.bai[0]} — ${k}`));
process.exit(hong.length ? 2 : 0);
