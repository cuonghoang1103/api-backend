#!/usr/bin/env node
/**
 * kiem-link-tai.mjs — mọi link tải và tài nguyên CỦA MÌNH trong bài có tệp thật không. Chạy trước mỗi lượt deploy.
 * Sinh ra 23/12/2026 (sổ lỗi GOITAI2312): hai gói lab bấm tải là 404 suốt một tháng mà không gì báo.
 *
 *   node --env-file=.env scripts/kiem-link-tai.mjs                 # đối chiếu danh sách kho R2 (khoảng 5 phút, liệt kê kho chiếm phần lớn)
 *   node --env-file=.env scripts/kiem-link-tai.mjs --nhanh         # chỉ quét chữ, không nạp mô-đun khoá (khoảng 3 phút)
 *   node scripts/kiem-link-tai.mjs                                 # không có khoá R2: hỏi CDN bằng HEAD, bỏ qua ảnh
 *   … --md ra.md   --json ra.json   --khong-head
 *
 * CHỈ BÁO, KHÔNG CHẶN: luôn thoát mã 0 (trừ khi chính script hỏng). CHỈ ĐỌC: không ghi, không xoá gì trên R2.
 *
 * Cách làm:
 *   1. Quét chữ các tệp git theo dõi trong content/, frontend/src, src: URL media.cuongthai.com, pub-….r2.dev,
 *      và đường tĩnh /tai-lieu/…, /images/… (kiểm có trong frontend/public).
 *   2. Nạp mô-đun khoá học (courses, academy, exams, exphub, course-videos) để thấy cả link GHÉP bằng biến
 *      (`${R2}/x.zip`), và biết link nằm ở khoá nào, bài nào.
 *   3. Có R2_* trong môi trường ⇒ liệt kê kho bằng ListObjects rồi so khoá. Không gọi CDN cho từng ảnh
 *      (hơn 100.000 link). Chỉ những link THIẾU mới được HEAD lại để chắc chắn, tối đa 5 yêu cầu mỗi giây.
 *      KHÔNG gọi API của web.
 *
 * Link nằm trong chữ ví dụ (khoá có đoạn đầu không tồn tại trong kho, như /y.jpg) in riêng, không tính là hỏng.
 */
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const val = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const co = (f) => args.includes(f);
const MEDIA = 'https://media.cuongthai.com/';
const LA_ANH = /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i;
const MIEN = /https?:\/\/(?:media\.cuongthai\.com|pub-[0-9a-f]{20,}\.r2\.dev)\/[^\s"'`<>()|\\,;{}]+/g;
/** Địa chỉ minh hoạ trong lời giảng hay chú thích, có đoạn đầu trùng thư mục thật của kho. */
const MINH_HOA = [/^images\/(a\.webp|x\.jpg)$/, /^images\/avatar\/u42\//, /-1a2b3c4d\.mp4$/, /^hoc\/kham-pha\/bia\/internet-di-qua-day-dai-duong\.webp$/];
/** Bỏ đoạn đuôi của câu văn, giải thực thể HTML và %xx ⇒ khoá trên kho. null = chữ ví dụ hoặc link còn biến. */
export function khoaCua(url) {
  let u = url.replace(/&amp;/g, '&').replace(/^https?:\/\/[^/]+\//, '').split(/[?#]/)[0].replace(/[.:!*…]+$/, '');
  if (!u || /[$]|\.\.\.|…|&(lt|gt|quot);/.test(url)) return null;
  try { u = decodeURIComponent(u); } catch { /* giữ nguyên */ }
  return u;
}
/** Thư mục (kết thúc bằng / hoặc không có đuôi tệp) thường là hằng gốc để ghép, không phải link bấm được. */
export const laTep = (k) => /\.[A-Za-z0-9]{1,8}$/.test(k);

/* ─── tiến trình con: nạp vài mô-đun, in link kèm khoá/bài ─── */
if (co('--con')) {
  const ra = [];
  const di = (v, noi, sau = 0) => {
    if (typeof v === 'string') { for (const m of v.match(MIEN) ?? []) ra.push([m, noi]); return; }
    if (!v || typeof v !== 'object' || sau > 14) return;
    if (Array.isArray(v)) { for (const x of v) di(x, noi, sau + 1); return; }
    const n = typeof v.slug === 'string' ? `${noi.split(' › ')[0]} › ${v.slug}` : noi;
    for (const x of Object.values(v)) di(x, n, sau + 1);
  };
  for (const f of JSON.parse(fs.readFileSync(val('--con'), 'utf8'))) {
    try { const m = await import(pathToFileURL(path.join(GOC, f)).href); di(m.default ?? { ...m }, f); }
    catch (e) { ra.push(['!LOI', `${f}: ${String(e.message).slice(0, 120)}`]); }
  }
  fs.writeFileSync(val('--ra'), JSON.stringify(ra));
  process.exit(0);
}

async function chinh() {
  const link = new Map(); // khoá → Set(nơi)
  const tinh = new Map(); // /tai-lieu/x.zip → Set(nơi)
  const them = (m, k, noi) => { if (!m.has(k)) m.set(k, new Set()); const s = m.get(k); if (s.size < 12) s.add(noi); };

  /* 1. quét chữ */
  const tep = execFileSync('git', ['ls-files', '-z', '--', 'content', 'frontend/src', 'src'], { cwd: GOC, maxBuffer: 1e9 })
    .toString().split('\0').filter((f) => /\.(mjs|js|ts|tsx|jsx|json|md|css|html|py|vtt|yml)$/.test(f) && !/\.test\.|\/__tests__\/|_syllabus-flm\/|\/_[^/]*\.md$|\/_[^/]*\/README\.md$/.test(f));
  const CONG_KHAI = path.join(GOC, 'frontend/public');
  const thuMucTinh = fs.readdirSync(CONG_KHAI, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const TINH = new RegExp(`(?:href|src|url)\\s*[=:(]\\s*\\\\?["'\`]?(/(?:tai-lieu|${thuMucTinh.join('|')})/[^\\s"'\`<>()|\\\\?#$]+\\.[a-z0-9]{2,5})`, 'gi');
  for (const f of tep) {
    let s; try { s = fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { continue; }
    const coMien = s.includes('media.cuongthai.com') || s.includes('.r2.dev');
    if (coMien) for (const m of s.match(MIEN) ?? []) { const k = khoaCua(m); if (k && laTep(k)) them(link, k, f); }
    // Trong bài, /images/a.png thường là mã ví dụ ⇒ chỉ tính /tai-lieu/ (tệp cho người học tải).
    for (const m of s.matchAll(TINH)) if (f.startsWith('frontend/') || m[1].startsWith('/tai-lieu/')) them(tinh, m[1], f);
  }
  console.log(`Quét chữ ${tep.length} tệp: ${link.size} link kho, ${tinh.size} đường tĩnh.`);

  /* 2. nạp mô-đun khoá */
  const loiNap = [];
  if (!co('--nhanh')) {
    const md = ['courses', 'academy', 'exams', 'exphub', 'course-videos'].flatMap((d) =>
      fs.readdirSync(path.join(GOC, 'content', d)).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).map((f) => `content/${d}/${f}`));
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-link-'));
    const LO = 40;
    for (let i = 0; i < md.length; i += LO) {
      const vao = path.join(tam, 'vao.json'); const ra = path.join(tam, `ra-${i}.json`);
      fs.writeFileSync(vao, JSON.stringify(md.slice(i, i + LO)));
      const r = spawnSync(process.execPath, ['--max-old-space-size=3072', fileURLToPath(import.meta.url), '--con', vao, '--ra', ra], { cwd: GOC, timeout: 300_000, stdio: ['ignore', 'ignore', 'pipe'] });
      if (!fs.existsSync(ra)) { loiNap.push(`lô ${i}: ${String(r.stderr).slice(-160)}`); continue; }
      for (const [u, noi] of JSON.parse(fs.readFileSync(ra, 'utf8'))) {
        if (u === '!LOI') { loiNap.push(noi); continue; }
        const k = khoaCua(u); if (k && laTep(k)) them(link, k, noi);
      }
    }
    fs.rmSync(tam, { recursive: true, force: true });
    console.log(`Nạp ${md.length} mô-đun khoá (${loiNap.length} lỗi nạp): tổng ${link.size} link kho.`);
  }

  /* 3. đối chiếu */
  for (const k of [...link.keys()]) if (MINH_HOA.some((x) => x.test(k))) link.delete(k);
  // Bìa khai trong spec bị content/courses/covers.json đè lúc seed ⇒ web dùng bìa trong bản đồ, không dùng link cũ.
  const bia = JSON.parse(fs.readFileSync(path.join(GOC, 'content/courses/covers.json'), 'utf8'));
  for (const slug of Object.keys(bia)) link.delete(`images/course-covers/${slug}.png`);
  const R2 = ['R2_BUCKET_NAME', 'R2_ENDPOINT_URL', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'].every((k) => process.env[k]);
  let nghi = []; let viDu = [];
  if (R2) {
    const { S3Client, ListObjectsV2Command } = await import('@aws-sdk/client-s3');
    const s3 = new S3Client({ region: process.env.R2_REGION || 'auto', endpoint: process.env.R2_ENDPOINT_URL,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
    const dau = await s3.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET_NAME, Delimiter: '/' }));
    const goc = new Set((dau.CommonPrefixes ?? []).map((p) => p.Prefix));
    const can = new Set([...link.keys()].map((k) => k.split('/')[0] + '/').filter((p) => goc.has(p)));
    const kho = new Set((dau.Contents ?? []).map((o) => o.Key));
    for (const p of can) {
      let t;
      do {
        const r = await s3.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET_NAME, Prefix: p, ContinuationToken: t }));
        for (const o of r.Contents ?? []) kho.add(o.Key);
        t = r.NextContinuationToken;
      } while (t);
    }
    console.log(`Kho R2: ${kho.size} tệp trong ${can.size} thư mục gốc.`);
    for (const k of link.keys()) if (!kho.has(k)) (k.includes('/') && goc.has(k.split('/')[0] + '/') ? nghi : viDu).push(k);
  } else {
    nghi = [...link.keys()].filter((k) => !LA_ANH.test(k));
    console.log(`Không có khoá R2: HEAD ${nghi.length} link không phải ảnh (khoảng ${Math.ceil(nghi.length / 300)} phút), bỏ qua ${link.size - nghi.length} ảnh.`);
  }
  const hong = [];
  for (const k of nghi) {
    let ma = 'thiếu trên kho';
    if (!co('--khong-head')) {
      const t0 = Date.now();
      try { ma = (await fetch(MEDIA + k.split('/').map(encodeURIComponent).join('/'), { method: 'HEAD', signal: AbortSignal.timeout(20_000) })).status; }
      catch (e) { ma = `lỗi mạng (${e.name})`; }
      await new Promise((ok) => setTimeout(ok, Math.max(0, 210 - (Date.now() - t0))));
    }
    if (ma !== 200) hong.push({ link: MEDIA + k, ma, noi: [...link.get(k)] });
  }
  for (const [d, noi] of tinh) if (!fs.existsSync(path.join(CONG_KHAI, decodeURIComponent(d)))) hong.push({ link: d, ma: 'không có trong frontend/public', noi: [...noi] });

  hong.sort((a, b) => a.link.localeCompare(b.link));
  console.log(`\n${hong.length ? '⚠' : '✓'} ${hong.length} link hỏng / ${link.size + tinh.size} link.`);
  for (const h of hong.slice(0, 80)) console.log(`  ${h.ma}  ${h.link}\n        ở: ${h.noi.slice(0, 4).join(' · ')}${h.noi.length > 4 ? ' …' : ''}`);
  if (hong.length > 80) console.log(`  … còn ${hong.length - 80} link nữa (dùng --json hoặc --md để xem hết)`);
  if (viDu.length) console.log(`\n(${viDu.length} link trong chữ ví dụ, không tính: ${viDu.slice(0, 8).join(', ')}${viDu.length > 8 ? '…' : ''})`);
  if (loiNap.length) console.log(`\nKhông nạp được:\n  ${loiNap.slice(0, 10).join('\n  ')}`);
  if (val('--json')) fs.writeFileSync(val('--json'), JSON.stringify({ luc: new Date().toISOString(), tong: link.size + tinh.size, hong, viDu, loiNap }, null, 1));
  if (val('--md')) fs.writeFileSync(val('--md'), `# Link hỏng (${hong.length})\n\n| Mã | Link | Ở đâu |\n|---|---|---|\n${hong.map((h) => `| ${h.ma} | ${h.link} | ${h.noi.join('<br>')} |`).join('\n')}\n`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await chinh();
