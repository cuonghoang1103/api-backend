/**
 * Soát dấu DONE (frontend/src/lib/khoaDu100.ts): mỗi khoá có content/course-videos ⇒ bài VIDEO bắt buộc (trừ điều kiện qua môn, tính điểm,
 * chữa đề, thi cuối kỳ) đã có video chưa, và video có phải GIỌNG MỚI (cuong8, sau 16/11/2026 23:19) không.
 *   node scripts/kiem-done-khoa.mjs [slug khoá…]        CHI_TIET=1 in tên bài thiếu · LAM_MOI=1 bỏ bản nhớ hôm nay
 * GỌI WEB CHẬM (24/12/2026): danh sách bài lấy từ web thật, tối đa 1 lượt / 2,5 giây, mỗi khoá 1 lượt, nhớ ra đĩa dùng lại trong ngày, gặp 429 là
 * DỪNG HẲN. Lý do: gọi dồn từng làm đầy giới hạn 2.000 lượt / 15 phút theo IP của mạng nhà, chủ máy không nghe được nhạc trên web.
 * ĐỪNG gọi từng bài một; cần nội dung bài thì đọc content/courses ở máy.
 */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const GOC = process.env.API ?? fileURLToPath(new URL('..', import.meta.url)), S = process.env.DONE_DIR ?? os.homedir() + '/Documents/claude-scratch-ae6';
const NHIP = 2500, NHO = `${S}/nho-web/${new Date().toLocaleDateString('sv')}`; fs.mkdirSync(NHO, { recursive: true });
let lanCuoi = 0;
/** Lấy một khoá: bản nhớ trong ngày trước; không có mới gọi web, đúng nhịp. 429 ⇒ thoát cả chương trình. */
export async function layKhoa(slug) {
  const f = path.join(NHO, `${slug}.json`);
  if (!process.env.LAM_MOI && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const cho = lanCuoi + NHIP - Date.now(); if (cho > 0) await new Promise((r) => setTimeout(r, cho));
  lanCuoi = Date.now(); const r = await fetch(`https://cuongthai.com/api/v1/courses/${slug}`);
  if (r.status === 429) { console.error('\nWeb trả 429: DỪNG HẲN. Chờ hết cửa sổ 15 phút rồi chạy lại, khoá đã lấy được nhớ sẵn.'); process.exit(3); }
  if (!r.ok) return null;
  const j = await r.json(), d = j.data || j; fs.writeFileSync(f, JSON.stringify(d)); return d;
}
const CUT = new Date('2026-11-16T23:19:00+07:00').getTime() / 1000;
const docJson = (f, m) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : m);
const MAP = docJson(`${S}/done-map-gop.json`, {}), lmCache = docJson(`${S}/done-lm.json`, {});
const BO_BAI = /qua môn|passing|grading|tính điểm|cách chấm|chữa (trọn )?đề|walkthrough|exam review|chữa đề/i;
const BO_MUC = /thi cuối kỳ|final exam|chữa trọn đề|fe review|pe review|đề thi|exam/i;
// Ngoại lệ đã chốt 23/12: bốn bài luyện đề MAS291 là video chữa đề, chủ trang tự quay ⇒ không tính là thiếu.
const NGOAI_LE = new Set(['mas291-pt1-luyen-de', 'mas291-pt2-luyen-de', 'mas291-pt3-luyen-de', 'mas291-de-fe-mau']);
/** Giờ của tệp video trên kho media (tên miền khác, không tính vào giới hạn của web); nhớ mãi vì tệp có mã băm trong tên. */
async function lm(url) {
  if (url in lmCache) return lmCache[url];
  try { const r = await fetch(url, { method: 'HEAD' }); return (lmCache[url] = r.ok ? new Date(r.headers.get('last-modified')).getTime() / 1000 : -1); } catch { return null; }
}
const chon = process.argv.slice(2), kq = [];
for (const f of fs.readdirSync(`${GOC}/content/course-videos`).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
  const slug = f.replace('.mjs', ''); if (chon.length && !chon.includes(slug)) continue;
  let les; try { les = (await import(pathToFileURL(`${GOC}/content/course-videos/${f}`).href)).default.lessons || {}; } catch { continue; }
  let d; try { d = await layKhoa(slug); } catch { continue; }
  if (!d?.sections) continue;
  const req = [];
  for (const s of d.sections) if (!BO_MUC.test(s.title)) for (const l of s.lessons || []) {
    if (NGOAI_LE.has(l.slug) || BO_BAI.test(l.title) || ['QUIZ', 'EXERCISE'].includes(l.lessonType)) continue;
    if (l.lessonType === 'VIDEO' || les[l.slug]?.vi?.url) req.push(l.slug); // bài đọc không video ⇒ không bắt buộc, phải tự xem riêng
  }
  if (!req.length) continue;
  const thieu = [], cu = []; let moi = 0;
  for (const s of req) {
    const u = les[s]?.vi?.url; if (!u) { thieu.push(s); continue; }
    const m = MAP[u.split('/').pop()], t = m?.g ? (m.g >= CUT && m.t >= m.g - 60 ? CUT : 0) : await lm(u);
    if (t != null && t >= CUT) moi++; else cu.push(s);
  }
  kq.push({ slug, tong: req.length, co: req.length - thieu.length, moi, thieu: thieu.length, cu: cu.length, vdThieu: thieu.slice(0, 6), vdCu: cu.slice(0, 6) }); process.stderr.write('.');
}
fs.writeFileSync(`${S}/done-lm.json`, JSON.stringify(lmCache)); fs.writeFileSync(`${S}/kiem-done-khoa.json`, JSON.stringify(kq, null, 1));
kq.sort((a, b) => b.moi / b.tong - a.moi / a.tong);
for (const k of kq) console.log(`${k.moi === k.tong ? '🔴 ĐỦ' : '    '} ${k.slug.padEnd(60)} bắt buộc ${k.tong} · có video ${k.co} · giọng mới ${k.moi} · thiếu ${k.thieu} · giọng cũ ${k.cu}`);
if (process.env.CHI_TIET) for (const k of kq) if (k.thieu || k.cu) console.log('   ', k.slug, 'thiếu:', k.vdThieu.join(','), 'cũ:', k.vdCu.join(','));
