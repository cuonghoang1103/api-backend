#!/usr/bin/env node
/**
 * kiem-anh-web.mjs — rà MỌI ảnh mà web công khai đang trỏ tới, in ra các mục hỏng.
 * ─────────────────────────────────────────────────────────────────────────────
 * Sinh ra 20/12/2026 (sổ lỗi ANHWEB2012): /courses mục "Khoá mới" có ~10 khoá hiện
 * ô chữ thay ảnh bìa, Academy có 15 môn mất bìa — không có gì báo, chỉ người dùng
 * nhìn mới thấy. Script này là "người nhìn" đó.
 *
 * CHỈ ĐỌC, không cần đăng nhập, không cần .env:
 *   1. Gọi các API công khai (khoá học, Academy, blog, tech-trends, Code Lab, dự án,
 *      game, khám phá, promo landing…), lấy mọi trường trông như ảnh
 *      (thumbnailUrl / coverImageUrl / imageUrl / posterUrl / avatarUrl / …).
 *   2. Quét `frontend/src` tìm ảnh tĩnh `/…png|jpg|svg…` ⇒ kiểm có trong
 *      `frontend/public` không; và các URL `https://media.cuongthai.com/…` viết cứng.
 *   3. Mỗi ảnh xếp loại: RONG (null/rỗng — chỉ tính lỗi với trường BÌA BẮT BUỘC),
 *      404 / lỗi HTTP khác, 200-nhưng-không-phải-ảnh, hoặc OK.
 *
 *   node scripts/kiem-anh-web.mjs                 # in tóm tắt + danh sách hỏng
 *   node scripts/kiem-anh-web.mjs --md out.md     # ghi thêm bảng markdown
 *   node scripts/kiem-anh-web.mjs --json out.json # ghi thêm toàn bộ kết quả
 *   node scripts/kiem-anh-web.mjs --base http://localhost:4000 --site http://localhost:3000
 *   node scripts/kiem-anh-web.mjs --nhom courses,academy   # chỉ vài nhóm
 *   node --env-file=.env scripts/kiem-anh-web.mjs --noi-dung   # TRƯỚC deploy: ảnh bìa mà spec/bản đồ trong repo sẽ ghi
 *       vào CSDL có tệp thật trên R2 không — kiểm bằng HeadObject (KHÔNG GET, nên không làm Cloudflare nhớ 404).
 *
 * Thoát mã 1 nếu có mục hỏng (dùng được làm chốt kiểm sau deploy).
 *
 * ⚠️ Nó GỌI các URL ảnh. Với ảnh đang 404, biên Cloudflare có thể nhớ cái 404 đó —
 * vô hại với URL đã hỏng sẵn (người dùng cũng đang gọi nó), nhưng ĐỪNG chạy script
 * này lên một URL bạn SẮP đẩy tệp lên. Ảnh mới luôn mang khoá / `?v=` mới.
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const val = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const API = (val('--base', 'https://cuongthai.com')).replace(/\/$/, '') + '/api/v1';
const SITE = (val('--site', 'https://cuongthai.com')).replace(/\/$/, '');
const MEDIA = (val('--media', 'https://media.cuongthai.com')).replace(/\/$/, '');
const MD = val('--md');
const JSON_OUT = val('--json');
const CHI = val('--nhom') ? new Set(val('--nhom').split(',')) : null;
const SONG_SONG = Math.min(8, Number(val('--song-song', 8)) || 8);   // trần 8: máy Mac từng sập vì quá tải (21/12)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* Trường trông như ảnh. `icon` cố ý KHÔNG có: ở đây nó thường là emoji / tên icon. */
const TRUONG_ANH = /^(thumbnailUrl|thumbnail|coverImageUrl|coverImage|coverUrl|imageUrl|image|posterUrl|poster|avatarUrl|logoUrl|bannerUrl|ogImage|previewImageUrl|anhBia)$/;
/* Trường BÌA BẮT BUỘC theo nhóm — rỗng ở đây là lỗi (thẻ hiện ô chữ thay ảnh). */
const BIA_BAT_BUOC = { courses: 'thumbnailUrl', academy: 'thumbnailUrl', 'courses-featured': 'thumbnailUrl' };

async function layJson(url) {
  for (let lan = 0; lan < 3; lan++) {
    try {
      const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'kiem-anh-web/1.0' } });
      if (!r.ok) return { loi: `HTTP ${r.status}` };
      return { data: await r.json() };
    } catch (e) {
      if (lan === 2) return { loi: String(e.message || e) };
      await new Promise((res) => setTimeout(res, 800 * (lan + 1)));
    }
  }
}

/* Đi hết cây JSON, gom mọi trường ảnh kèm nhãn (title/name/slug gần nhất). */
function gomAnh(nhom, goc, nguon, out) {
  const di = (v, nhan, duong) => {
    if (Array.isArray(v)) { v.forEach((x, i) => di(x, nhan, `${duong}[${i}]`)); return; }
    if (!v || typeof v !== 'object') return;
    const ten = v.slug || v.title || v.name || v.username || nhan;
    const tieuDe = String(v.title || v.name || v.slug || ten || '').split('|||')[0];
    for (const [k, x] of Object.entries(v)) {
      if (TRUONG_ANH.test(k) && (typeof x === 'string' || x == null)) {
        // bỏ avatar của người (instructor/author) khi null — người không ảnh là chuyện thường
        if (x == null && !(BIA_BAT_BUOC[nhom] === k && 'slug' in v)) continue;
        out.push({ nhom, nguon, khoa: v.slug || String(ten || ''), ten: tieuDe, truong: k, url: x ?? '' });
      } else if (x && typeof x === 'object') di(x, ten, `${duong}.${k}`);
    }
  };
  di(goc, '', '');
}

async function layPhanTrang(nhom, duong, out, kichCo = 100, trangDau = 1) {
  for (let trang = trangDau; trang < trangDau + 200; trang++) {
    const sep = duong.includes('?') ? '&' : '?';
    const url = `${API}/${duong}${sep}page=${trang}&size=${kichCo}`;
    const r = await layJson(url);
    if (r.loi) { out.loiNguon.push(`${nhom}: ${url} → ${r.loi}`); return; }
    gomAnh(nhom, r.data.data, duong, out.anh);
    const p = r.data.pagination;
    if (!p || !Array.isArray(r.data.data) || r.data.data.length === 0) return;
    if (trang - trangDau + 1 >= (p.totalPages ?? 1)) return;
  }
}

async function layMot(nhom, duong, out) {
  const r = await layJson(`${API}/${duong}`);
  if (r.loi) { out.loiNguon.push(`${nhom}: ${API}/${duong} → ${r.loi}`); return; }
  gomAnh(nhom, r.data.data ?? r.data, duong, out.anh);
}

/* ── ảnh tĩnh trong frontend ─────────────────────────────────────────────── */
function duyetTep(dir, ra = []) {
  for (const t of readdirSync(dir)) {
    if (t === 'node_modules' || t.startsWith('.')) continue;
    const p = path.join(dir, t);
    const s = statSync(p);
    if (s.isDirectory()) duyetTep(p, ra);
    else if (/\.(tsx?|jsx?|css|mjs)$/.test(t) && s.size < 3_000_000) ra.push(p);
  }
  return ra;
}

/* Không phải ảnh của web: test, dữ liệu kịch bản mô phỏng (URL giả có chủ đích), đường dẫn trong FS ảo của Pyodide /
   máy Linux mô phỏng. */
const BO_QUA_TEP = /(\.test\.[jt]sx?$|\/__tests__\/|components\/simulation\/scenarios\/|components\/os-lab\/engine\/)/;
const BO_QUA_GIA_TRI = /^\/(srv|xuat|tmp|home|etc|var)\/|%[ds]/;

function quetFrontend(out) {
  const src = path.join(ROOT, 'frontend/src');
  const pub = path.join(ROOT, 'frontend/public');
  if (!existsSync(src)) return;
  const daThay = new Map();
  const reTinh = /["'`(]((?:\/[A-Za-z0-9._@%-]+)+\.(?:png|jpe?g|webp|svg|gif|avif|ico))(?:\?[^"'`)\s]*)?["'`)]/g;
  const reMedia = /https:\/\/media\.cuongthai\.com\/[A-Za-z0-9._~%/-]+\.(?:png|jpe?g|webp|svg|gif|avif)(?:\?v=[A-Za-z0-9._-]+)?/g;
  for (const f of duyetTep(src)) {
    const rel = path.relative(ROOT, f);
    if (BO_QUA_TEP.test(rel)) continue;
    const txt = readFileSync(f, 'utf8');
    for (const m of txt.matchAll(reTinh)) {
      const p = m[1];
      if (p.startsWith('//') || /\$\{/.test(p) || p.startsWith('/api/') || p.startsWith('/_next/') || BO_QUA_GIA_TRI.test(p)) continue;
      if (!daThay.has(p)) daThay.set(p, { tep: rel, loai: 'tinh' });
    }
    for (const m of txt.matchAll(reMedia)) {
      if (!daThay.has(m[0])) daThay.set(m[0], { tep: rel, loai: 'media' });
    }
  }
  for (const [p, { tep, loai }] of daThay) {
    if (loai === 'tinh') {
      let giai = p; try { giai = decodeURIComponent(p); } catch { /* giữ nguyên */ }
      const coTep = existsSync(path.join(pub, giai));
      out.anh.push({ nhom: 'frontend-public', nguon: tep, khoa: p, ten: p, truong: 'src', url: p, tinh: coTep ? 'OK' : 'THIEU_TEP' });
    } else {
      out.anh.push({ nhom: 'frontend-media', nguon: tep, khoa: p, ten: p.split('/').pop(), truong: 'src', url: p });
    }
  }
}

/* ── kiểm HTTP ──────────────────────────────────────────────────────────── */
function chuanHoa(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^(data|blob):/.test(s)) return s;
  if (/^https?:\/\//.test(s)) return s;
  if (s.startsWith('//')) return 'https:' + s;
  if (s.startsWith('/')) return SITE + s;
  return `${MEDIA}/${s.replace(/^\/+/, '')}`;
}

async function kiemUrl(url) {
  if (url.startsWith('data:')) return { trangThai: 'OK', ma: 'data' };
  const thu = async (method) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'kiem-anh-web/1.0' } });
      const ct = r.headers.get('content-type') || '';
      if (method === 'GET') { try { await r.body?.cancel(); } catch { /* bỏ qua */ } }
      return { ma: r.status, ct, cf: r.headers.get('cf-cache-status') || '' };
    } finally { clearTimeout(t); }
  };
  try {
    let r = await thu('HEAD');
    if (r.ma === 405 || r.ma === 403 || r.ma === 501) r = await thu('GET');
    if (r.ma >= 200 && r.ma < 300) {
      const laAnh = /^image\//i.test(r.ct) || (/svg/i.test(r.ct));
      return { trangThai: laAnh ? 'OK' : 'KHONG_PHAI_ANH', ma: r.ma, ct: r.ct, cf: r.cf };
    }
    return { trangThai: r.ma === 404 ? '404' : `HTTP_${r.ma}`, ma: r.ma, ct: r.ct, cf: r.cf };
  } catch (e) {
    return { trangThai: 'LOI_MANG', ma: 0, ct: String(e.message || e) };
  }
}

async function chayGioiHan(viec, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < viec.length) { const k = i++; await fn(viec[k], k); }
  }));
}

/* ── --noi-dung: ảnh bìa trong REPO (spec + bản đồ) có tệp trên R2 không ─────────────────────────────────────────
   Đây là chốt TRƯỚC deploy cho đúng lỗi ANHWEB2012: spec khai `thumbnailUrl` "URL tương lai" mà ảnh chưa ai đẩy.
   Thứ tự thắng khớp với seeder: khoá thường = content/courses/covers.json → spec (course-seed.mjs); Academy = spec →
   content/academy/covers.json (academy-seed-course.mjs). Chỉ HeadObject trên R2 — cần biến R2_* (node --env-file=.env). */
async function kiemNoiDung() {
  const docJson = (p) => { try { return JSON.parse(readFileSync(path.join(ROOT, p), 'utf8')); } catch { return {}; } };
  // `ten: '…'` hoặc kiểu JSON `"ten": "…"` (vài spec Academy viết như JSON).
  const layTruong = (txt, ten) => (txt.match(new RegExp(`(?:^|[\\s{,])["']?${ten}["']?\\s*:\\s*['"\`]([^'"\`]+)['"\`]`)) || [])[1];
  const viec = [];
  const mapKhoa = docJson('content/courses/covers.json');
  for (const f of readdirSync(path.join(ROOT, 'content/courses')).filter((x) => x.endsWith('.mjs'))) {
    const txt = readFileSync(path.join(ROOT, 'content/courses', f), 'utf8');
    // slug ĐẦU TIÊN của file thường là của `category` ⇒ tìm sau khối `course: {`.
    const iKhoa = txt.search(/["']?\bcourse["']?\s*[:=]\s*\{/);
    const slug = layTruong(iKhoa >= 0 ? txt.slice(iKhoa) : txt, 'slug');
    const url = (slug && mapKhoa[slug]) || layTruong(txt, 'thumbnailUrl');
    viec.push({ nhom: 'repo-courses', khoa: slug || f, tep: `content/courses/${f}`, url: url || '' });
  }
  const mapMon = docJson('content/academy/covers.json');
  for (const f of readdirSync(path.join(ROOT, 'content/academy')).filter((x) => x.endsWith('.mjs'))) {
    const txt = readFileSync(path.join(ROOT, 'content/academy', f), 'utf8');
    const ma = layTruong(txt, 'courseCode');
    const url = layTruong(txt, 'thumbnailUrl') || (ma && mapMon[ma]);
    viec.push({ nhom: 'repo-academy', khoa: ma || f, tep: `content/academy/${f}`, url: url || '' });
  }
  const can = ['R2_ENDPOINT_URL', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME'].filter((k) => !process.env[k]);
  if (can.length) { console.error(`✗ --noi-dung cần biến ${can.join(', ')} (chạy: node --env-file=.env scripts/kiem-anh-web.mjs --noi-dung)`); process.exit(2); }
  const { S3Client, HeadObjectCommand } = await import('@aws-sdk/client-s3');
  const s3 = new S3Client({ region: process.env.R2_REGION || 'auto', endpoint: process.env.R2_ENDPOINT_URL,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
  const goc = MEDIA + '/';
  await chayGioiHan(viec, SONG_SONG, async (v) => {
    if (!v.url) { v.trangThai = 'RONG'; return; }       // không khai ⇒ seeder giữ bìa đang có; báo để biết
    if (!v.url.startsWith(goc)) { v.trangThai = 'NGOAI_R2'; return; }
    const key = decodeURIComponent(new URL(v.url).pathname.replace(/^\/+/, ''));
    try { await s3.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key })); v.trangThai = 'OK'; }
    catch (e) { v.trangThai = e?.$metadata?.httpStatusCode === 404 || e?.name === 'NotFound' ? 'THIEU_TREN_R2' : `LOI_${e?.name || 'R2'}`; }
  });
  const hongNd = viec.filter((v) => v.trangThai !== 'OK' && v.trangThai !== 'NGOAI_R2');
  const dem = (n, t) => viec.filter((v) => v.nhom === n && v.trangThai === t).length;
  for (const n of ['repo-courses', 'repo-academy']) {
    console.log(`${n.padEnd(14)} OK ${dem(n, 'OK')} · thiếu trên R2 ${dem(n, 'THIEU_TREN_R2')} · không khai ${dem(n, 'RONG')} · ngoài R2 ${dem(n, 'NGOAI_R2')}`);
  }
  for (const v of hongNd) console.log(`  [${v.nhom}] ${v.trangThai.padEnd(14)} ${v.khoa} · ${v.tep} · ${v.url || '(không khai thumbnailUrl)'}`);
  const thieu = viec.filter((v) => v.trangThai === 'THIEU_TREN_R2' || v.trangThai.startsWith('LOI_'));
  process.exit(thieu.length ? 1 : 0);
}
if (args.includes('--noi-dung')) await kiemNoiDung();

/* ── chạy ───────────────────────────────────────────────────────────────── */
const out = { anh: [], loiNguon: [] };
const NHOM = {
  courses: () => Promise.all([
    layMot('courses', 'courses/chuong-trinh', out),
    layPhanTrang('courses', 'courses?gon=1', out),
  ]),
  'courses-featured': () => layMot('courses-featured', 'courses/featured', out),
  academy: () => layPhanTrang('academy', 'courses?academy=1&gon=1', out),
  blog: () => layPhanTrang('blog', 'blog/posts', out, 50),
  // tech-trends đếm trang từ 0 (page=1 trả rỗng).
  'tech-trends': () => layPhanTrang('tech-trends', 'tech-trends/articles', out, 50, 0),
  codelab: () => layMot('codelab', 'code-lab/groups', out),
  projects: () => layPhanTrang('projects', 'projects', out, 50),
  games: () => layMot('games', 'games', out),
  'kham-pha': () => layMot('kham-pha', 'kham-pha', out),
  landing: () => layMot('landing', 'landing/promos', out),
  'course-categories': () => layMot('course-categories', 'course-categories', out),
  frontend: async () => quetFrontend(out),
};
const chay = Object.entries(NHOM).filter(([k]) => !CHI || CHI.has(k) || (k === 'frontend' && (CHI.has('frontend-public') || CHI.has('frontend-media'))));
console.log(`kiem-anh-web — API ${API} · media ${MEDIA} · ${chay.length} nhóm`);
await Promise.all(chay.map(([, f]) => f()));

/* Khử trùng: cùng (nhóm, khoá, trường, url) chỉ giữ một. */
const gap = new Map();
for (const a of out.anh) {
  const k = `${a.nhom}|${a.khoa}|${a.truong}|${a.url}`;
  if (!gap.has(k)) gap.set(k, a);
}
const ds = [...gap.values()];

/* Kiểm mỗi URL đúng một lần. */
const urlCanKiem = [...new Set(ds.filter((a) => a.url && !a.tinh).map((a) => chuanHoa(a.url)))];
const ketQuaUrl = new Map();
await chayGioiHan(urlCanKiem, SONG_SONG, async (u) => { ketQuaUrl.set(u, await kiemUrl(u)); });

for (const a of ds) {
  if (a.tinh) { a.trangThai = a.tinh; continue; }
  if (!a.url) { a.trangThai = 'RONG'; continue; }
  const r = ketQuaUrl.get(chuanHoa(a.url));
  Object.assign(a, r, { urlDay: chuanHoa(a.url) });
}

const hong = ds.filter((a) => a.trangThai !== 'OK');
const theoNhom = {};
for (const a of ds) {
  const t = (theoNhom[a.nhom] ||= { tong: 0, OK: 0, RONG: 0, '404': 0, khac: 0, KHONG_PHAI_ANH: 0 });
  t.tong++;
  if (a.trangThai === 'OK') t.OK++;
  else if (a.trangThai === 'RONG') t.RONG++;
  else if (a.trangThai === '404' || a.trangThai === 'THIEU_TEP') t['404']++;
  else if (a.trangThai === 'KHONG_PHAI_ANH') t.KHONG_PHAI_ANH++;
  else t.khac++;
}

console.log('\nNhóm                 tổng    OK  rỗng   404  không-ảnh  khác');
for (const [k, t] of Object.entries(theoNhom).sort()) {
  console.log(`${k.padEnd(20)} ${String(t.tong).padStart(5)} ${String(t.OK).padStart(5)} ${String(t.RONG).padStart(5)} ${String(t['404']).padStart(5)} ${String(t.KHONG_PHAI_ANH).padStart(10)} ${String(t.khac).padStart(5)}`);
}
if (out.loiNguon.length) {
  console.log('\n⚠ Nguồn API không đọc được:');
  for (const l of out.loiNguon) console.log('  ' + l);
}
if (hong.length) {
  console.log(`\n✗ ${hong.length} mục hỏng:`);
  for (const a of hong.sort((x, y) => (x.nhom + x.khoa).localeCompare(y.nhom + y.khoa))) {
    console.log(`  [${a.nhom}] ${a.trangThai.padEnd(14)} ${a.khoa} · ${a.truong} · ${a.url || '(rỗng)'}`);
  }
} else console.log('\n✓ Không có ảnh hỏng.');

if (MD) {
  const dong = [];
  dong.push(`# Rà ảnh toàn web — ${new Date().toISOString()}`, '', `API: ${API} · media: ${MEDIA}`, '');
  dong.push('| Nhóm | Tổng | OK | Rỗng | 404/thiếu tệp | 200 không phải ảnh | Khác |', '|---|---:|---:|---:|---:|---:|---:|');
  for (const [k, t] of Object.entries(theoNhom).sort()) dong.push(`| ${k} | ${t.tong} | ${t.OK} | ${t.RONG} | ${t['404']} | ${t.KHONG_PHAI_ANH} | ${t.khac} |`);
  if (out.loiNguon.length) { dong.push('', '## Nguồn API không đọc được', ''); for (const l of out.loiNguon) dong.push(`- ${l}`); }
  dong.push('', `## Mục hỏng (${hong.length})`, '', '| Nhóm | Trạng thái | Khoá/slug | Tên | Trường | URL | cf-cache |', '|---|---|---|---|---|---|---|');
  for (const a of hong) dong.push(`| ${a.nhom} | ${a.trangThai} | ${a.khoa} | ${String(a.ten).replace(/\|/g, '/')} | ${a.truong} | ${a.url || '(rỗng)'} | ${a.cf || ''} |`);
  writeFileSync(MD, dong.join('\n') + '\n');
  console.log(`\n→ đã ghi ${MD}`);
}
if (JSON_OUT) { writeFileSync(JSON_OUT, JSON.stringify({ theoNhom, hong, tatCa: ds, loiNguon: out.loiNguon }, null, 1)); console.log(`→ đã ghi ${JSON_OUT}`); }
process.exit(hong.length ? 1 : 0);
