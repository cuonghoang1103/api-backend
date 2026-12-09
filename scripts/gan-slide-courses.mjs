/**
 * gan-slide-courses.mjs — gắn ảnh slide đã render vào bài học của một khoá /courses (09/12/2026).
 * Dùng cho khoá có deck `scripts/slides-src/<tiền tố>-NN-M.mjs` (khuôn _k8s-chung / _jgc-chung) mà phần GIẢNG từng slide
 * CHƯA soạn ⇒ bài chỉ nhận khối ảnh (hàm SL() trong content/courses/<khoá>/_slides.mjs).
 *
 *   node scripts/gan-slide-courses.mjs --khoa kubernetes            # chỉ KIỂM + sinh slides-tieu-de.mjs
 *   node scripts/gan-slide-courses.mjs --khoa kubernetes --chen     # … + chèn ${SL('k8s-NN-M')} vào ĐẦU content của bài
 *
 * Làm gì (dừng ngay khi có gì lệch — không đoán):
 *   1. Nạp từng deck nguồn, kiểm tên tệp = deck.key = đúng mẫu, lấy tiêu đề TỪNG slide từ HTML đã dựng (<h1> bìa / <h2>).
 *   2. Đối chiếu số slide với số ảnh đã render (<thư mục ảnh>/<deck>/001..N.webp, liên tục, không thừa không thiếu).
 *   3. Ánh xạ deck ↔ bài: deck <tt>-CC-B ⇒ bài LESSON có slug `<tt>-C-B-…` VÀ tiêu đề "C.B — …";
 *      deck -00-8 / -00-9 ⇒ "Start here (1/2)" / "(2/2)". Tiêu đề bìa deck phải khớp tiêu đề bài (tỉ lệ từ ≥ 0,5).
 *   4. Ghi content/courses/<khoá>/slides-tieu-de.mjs (SINH TỰ ĐỘNG — đừng sửa tay, chạy lại script này).
 *   5. --chen: chèn `${SL('<deck>')}` ngay sau dấu ` mở content của đúng bài (CHỈ THÊM, idempotent) + dòng import SL.
 *
 * ⚠️ Tệp sNN-*.mjs của khoá do ghep.mjs (scratchpad agy-…) sinh ra — ghép lại thì chạy lại `--chen`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KHOA = {
  kubernetes: { tt: 'k8s', anh: '/Users/admin/Documents/video-bai-giang/k8s-slides' },
  'jenkins-gitlab-ci': { tt: 'jgc', anh: '/Users/admin/Documents/video-bai-giang/jgc-slides' },
};

const args = process.argv.slice(2);
const val = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const khoa = val('--khoa');
const CHEN = args.includes('--chen');
const cfg = KHOA[khoa];
if (!cfg) { console.error(`cần --khoa ${Object.keys(KHOA).join('|')}`); process.exit(1); }
const ANH = val('--anh') || cfg.anh;
const { tt } = cfg;
const loi = [];
const fail = (m) => loi.push(m);

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const chu = (html) => decode(html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const tieuDeSlide = (body) => {
  const b = body.replace(/<style>[\s\S]*?<\/style>/g, '');
  const m = b.match(/<h1>([\s\S]*?)<\/h1>/) || b.match(/<h2>([\s\S]*?)<\/h2>/);
  return m ? chu(m[1]) : '';
};
const tu = (s) => s.toLowerCase().replace(/[^a-z0-9.+#/-]+/g, ' ').split(' ').filter((w) => w.length > 2 && !['the', 'and', 'you', 'for', 'with', 'what', 'from', 'your'].includes(w));

/* 1–2. Deck nguồn + ảnh render */
const SRC = path.join(ROOT, 'scripts/slides-src');
const reDeck = new RegExp(`^${tt}-(\\d\\d)-(\\d+)$`);
const tep = fs.readdirSync(SRC).filter((f) => f.startsWith(`${tt}-`) && f.endsWith('.mjs')).sort();
const decks = [];
for (const f of tep) {
  const key = f.replace(/\.mjs$/, '');
  const m = key.match(reDeck);
  if (!m) { fail(`${f}: tên không đúng mẫu ${tt}-NN-M`); continue; }
  const mod = await import(pathToFileURL(path.join(SRC, f)).href);
  if (mod.deck?.key !== key) { fail(`${f}: deck.key = ${mod.deck?.key} ≠ tên tệp`); continue; }
  const titles = (mod.slides || []).map((s) => tieuDeSlide(s.body || ''));
  if (!titles.length) { fail(`${key}: không có slide`); continue; }
  titles.forEach((t, i) => { if (!t) fail(`${key}: slide ${i + 1} không lấy được tiêu đề`); });
  const dir = path.join(ANH, key);
  const anh = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.webp')).sort() : [];
  const mong = titles.map((_, i) => `${String(i + 1).padStart(3, '0')}.webp`);
  if (anh.join() !== mong.join()) fail(`${key}: deck ${titles.length} slide, ảnh render ${anh.length} (${dir})`);
  decks.push({ key, ch: +m[1], bai: +m[2], code: mod.deck.code, en: mod.deck.title, titles });
}

/* 3. Ánh xạ deck ↔ bài */
const course = (await import(pathToFileURL(path.join(ROOT, `content/courses/${khoa}.mjs`)).href)).default;
const lessons = course.sections.flatMap((s) => s.lessons.filter((l) => l.type === 'LESSON'));
const ra = {};
for (const d of decks) {
  const batDau = d.ch === 0 && (d.bai === 8 || d.bai === 9);
  const ung = lessons.filter((l) => {
    const en = l.title.split('|||')[0];
    if (!l.slug.startsWith(`${tt}-${d.ch}-${d.bai}-`)) return false;
    return batDau ? en.startsWith(`Start here (${d.bai - 7}/2)`) : en.startsWith(`${d.ch}.${d.bai} — `);
  });
  if (ung.length !== 1) { fail(`${d.key}: ${ung.length} bài ứng viên (${ung.map((l) => l.slug).join(', ')})`); continue; }
  const l = ung[0];
  const [enT, viT = enT] = l.title.split('|||');
  const bo = (s) => s.replace(/^\d+\.\d+ — /, '').replace(/^Start here \(\d\/2\) — /, '').replace(/^Bắt đầu tại đây \(\d\/2\) — /, '').trim();
  const a = tu(d.en), b = new Set(tu(enT));
  const tiLe = a.length ? a.filter((w) => b.has(w)).length / a.length : 0;
  if (tiLe < 0.5) fail(`${d.key}: tiêu đề deck "${d.en}" không khớp bài ${l.slug} "${enT}" (${tiLe.toFixed(2)})`);
  ra[d.key] = { code: d.code, slug: l.slug, en: bo(enT), vi: bo(viT), deckTitle: d.en, khop: +tiLe.toFixed(2), titles: d.titles };
}
const thieu = lessons.filter((l) => !Object.values(ra).some((r) => r.slug === l.slug));

if (loi.length) { console.error(`✗ ${loi.length} lỗi:\n  ` + loi.join('\n  ')); process.exit(1); }

/* 4. Ghi bảng tiêu đề */
const OUT = path.join(ROOT, `content/courses/${khoa}/slides-tieu-de.mjs`);
const dong = Object.entries(ra).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
fs.writeFileSync(OUT, `// slides-tieu-de.mjs — SINH TỰ ĐỘNG bởi scripts/gan-slide-courses.mjs --khoa ${khoa}. ĐỪNG SỬA TAY: sửa deck rồi chạy lại.\n` +
  `// Mỗi deck: bài nó gắn vào (slug), tiêu đề bài EN/VI, tiêu đề bìa deck + tỉ lệ khớp, tiêu đề TỪNG slide (lấy từ HTML deck đã dựng).\n` +
  `export default {\n${dong}\n};\n`);
console.log(`✓ ${decks.length} deck · ${decks.reduce((n, d) => n + d.titles.length, 0)} slide · khớp ảnh render · ghi ${path.relative(ROOT, OUT)}`);
for (const [k, v] of Object.entries(ra)) console.log(`  ${k.padEnd(9)} ${String(v.titles.length).padStart(3)} slide → ${v.slug.padEnd(34)} khớp ${v.khop}  "${v.deckTitle}"`);
if (thieu.length) console.log(`  (bài LESSON không có deck: ${thieu.map((l) => l.slug).join(', ')})`);

/* 5. Chèn vào bài */
if (CHEN) {
  const dirK = path.join(ROOT, `content/courses/${khoa}`);
  const files = fs.readdirSync(dirK).filter((f) => /^s\d\d-.*\.mjs$/.test(f)).map((f) => path.join(dirK, f));
  const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
  let chen = 0, coSan = 0;
  for (const [deck, v] of Object.entries(ra)) {
    const re = new RegExp(`slug:\\s*["']${v.slug}["']`, 'g');
    const noi = files.filter((f) => (src[f].match(re) || []).length);
    if (noi.length !== 1 || (src[noi[0]].match(re) || []).length !== 1) throw new Error(`${deck}: slug ${v.slug} phải có đúng 1 lần trong sNN-*.mjs`);
    const f = noi[0];
    let s = src[f];
    const iSlug = s.search(re);
    const iSau = s.slice(iSlug + 1).search(/\n\s*slug:\s*["']/);
    const het = iSau < 0 ? s.length : iSlug + 1 + iSau;
    const doan = s.slice(iSlug, het);
    const mC = doan.match(/\n(\s*)content: `/);
    if (!mC) throw new Error(`${deck}: bài ${v.slug} không có content: \``);
    const iC = iSlug + mC.index + mC[0].length;
    const tag = '${SL(' + `'${deck}'` + ')}';
    if (s.slice(iC, iC + tag.length) === tag) { coSan++; continue; }
    if (doan.includes('${SL(')) throw new Error(`${deck}: bài ${v.slug} đã có \${SL(…)} ở chỗ khác — kiểm tay`);
    s = s.slice(0, iC) + tag + s.slice(iC);
    if (!/^import \{ SL \} from '\.\/_slides\.mjs';$/m.test(s)) {
      const iE = s.search(/^export default/m);
      s = s.slice(0, iE) + `import { SL } from './_slides.mjs';\n` + s.slice(iE);
    }
    src[f] = s;
    chen++;
  }
  for (const f of files) if (src[f] !== fs.readFileSync(f, 'utf8')) fs.writeFileSync(f, src[f]);
  console.log(`✓ chèn ${chen} bài, đã có sẵn ${coSan}`);
}
