/**
 * Bài không được gắn slide KHÔNG tồn tại (sổ lỗi LINKHONG2312: 39 bài có phần giảng dài hơn bộ slide ⇒ ô ảnh vỡ,
 * lời giảng lệch hình). Không cần mạng: so với scripts/so-slide.json (npm run slide:ke-khai chụp từ R2).
 *
 * Đỏ vì vừa tải slide mới? Chạy `npm run slide:ke-khai` rồi commit so-slide.json. Đỏ vì "vượt quá" thì sửa bài.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SO = JSON.parse(fs.readFileSync(path.join(GOC, 'scripts/so-slide.json'), 'utf8'));
const ANH = /images\/((?:academy|courses)\/[^"'\\\s<>]+?)\/(\d{3})\.webp/g;

/** Bộ còn lệch, đang sửa theo đợt trên nhánh noi-dung/xep-giang-2312. Sửa xong thì XOÁ khỏi đây (test đòi). */
const DANG_SUA = new Set([]);

export function slideHong(chu, so = SO) {
  const hong = new Map();
  for (const [, bo, trang] of chu.matchAll(ANH)) {
    const co = so[bo]; const n = Number(trang);
    if (co === undefined) hong.set(bo, `${bo}: bộ này không có trong so-slide.json`);
    else if (Array.isArray(co) ? !co.includes(n) : n > co || n < 1) hong.set(bo, `${bo}: gắn trang ${n}, bộ slide chỉ có ${Array.isArray(co) ? co.length : co} trang`);
  }
  return hong;
}

if (process.argv.includes('--nap')) {
  // Tiến trình con: nạp mô-đun khoá, in { bộ: [lỗi, bài] }. Tách riêng để trả lại RAM (~3 GB) khi xong.
  const ra = {};
  for (const d of ['courses', 'academy']) for (const f of fs.readdirSync(path.join(GOC, 'content', d)).sort()) {
    if (!f.endsWith('.mjs') || f.startsWith('_')) continue;
    const m = await import(pathToFileURL(path.join(GOC, 'content', d, f)).href);
    for (const s of m.default?.sections ?? []) for (const l of s.lessons ?? [])
      for (const [bo, loi] of slideHong(JSON.stringify(l))) ra[bo] ??= [loi, `${d}/${f} › ${l.slug}`];
  }
  fs.writeFileSync(1, JSON.stringify(ra));
  process.exit(0);
}

const chuTrong = (h) => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<(li|div|p|h\d|br)[^>]*>/g, '\n').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ');
/** Khung mã chỉ còn dấu câu ⇒ bộ cắt mã của deck tìm nhầm dòng (Authentication 7.5 và 9.5, 23/12/2026). */
export const khoiMaTrong = (h) => !chuTrong(h).replace(/[\s….;:,(){}[\]]/g, '');
const tu = (s) => new Set(s.toLowerCase().replace(/&[a-z#0-9]+;/g, ' ').match(/[a-z0-9_]{2,}/g) ?? []);
/** Tiêu đề từng slide (nguồn dựng) so với tiêu đề từng mục giảng. Bìa bỏ qua; một mục diễn đạt khác thì cho qua. */
export function giangLech(slide, giang) {
  if (slide.length !== giang.length) return `bộ slide ${slide.length} trang, giảng ${giang.length} mục`;
  const sai = slide.flatMap((t, i) => {
    const a = tu(t), b = tu(giang[i]);
    return i && a.size && b.size && [...a].filter((x) => b.has(x)).length / Math.min(a.size, b.size) < 0.4 ? [`trang ${i + 1} "${t}" ≠ "${giang[i]}"`] : [];
  });
  return sai.length >= 2 ? sai.join('; ') : null;
}

if (process.argv.includes('--tieu-de')) {
  const ra = []; let so = 0;
  const KH = path.join(GOC, 'content/courses');
  for (const kh of fs.readdirSync(KH)) {
    const thu = path.join(KH, kh, 'giang');
    if (!fs.existsSync(thu)) continue;
    for (const f of fs.readdirSync(thu).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
      const giang = [...fs.readFileSync(path.join(thu, f), 'utf8').matchAll(/^\s*\[\d+,\s*(['"`])((?:\\.|(?!\1).)*)\1,/gm)].map((x) => x[2].replace(/\\(.)/g, '$1'));
      // Khuôn giảng khác, hoặc nguồn slide cần tệp chỉ có ở máy dựng: không so được.
      const m = giang.length ? await import(pathToFileURL(path.join(GOC, 'scripts/slides-src', f)).href).catch(() => null) : null;
      if (!m?.slides) continue;
      so++;
      m.slides.forEach((s, i) => { for (const x of (s.body ?? '').matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g)) if (khoiMaTrong(x[1])) ra.push(`${kh}/slides-src/${f}: khối mã ở trang ${i + 1} trống`); });
      const slide = m.slides.map((s) => (s.t ? chuTrong(String(s.t)) : chuTrong(s.body ?? '').split('\n').map((x) => x.trim()).filter(Boolean)[1] ?? ''));
      const l = giangLech(slide, giang);
      if (l) ra.push(`${kh}/giang/${f}: ${l}`);
    }
  }
  fs.writeFileSync(1, `\n@@${JSON.stringify({ so, ra })}`);
  process.exit(0);
}

test('phép kiểm bắt đúng trang vượt quá, bộ lạ, bộ thủng giữa chừng', () => {
  const so = { 'academy/A/v1/b': 9, 'academy/A/v1/c': [1, 3] };
  const h = (x) => [...slideHong(`<img src=\\"https://media.cuongthai.com/images/${x}.webp\\">`, so).keys()];
  assert.deepEqual(h('academy/A/v1/b/009'), []);
  assert.deepEqual(h('academy/A/v1/b/010'), ['academy/A/v1/b']);
  assert.deepEqual(h('academy/A/v1/c/002'), ['academy/A/v1/c']);
  assert.deepEqual(h('academy/A/v1/la/001'), ['academy/A/v1/la']);
});

test('mọi slide gắn trong bài đều có thật', { timeout: 300_000 }, () => {
  const r = spawnSync(process.execPath, ['--max-old-space-size=6144', fileURLToPath(import.meta.url), '--nap'], { cwd: GOC, env: { ...process.env, NODE_OPTIONS: '', NODE_TEST_CONTEXT: '' }, maxBuffer: 64e6 });
  assert.equal(r.status, 0, String(r.stderr).slice(-600));
  const hong = JSON.parse(r.stdout);
  const moi = Object.entries(hong).filter(([bo]) => !DANG_SUA.has(bo)).map(([, [loi, bai]]) => `${loi} (${bai})`);
  assert.deepEqual(moi, [], 'Bài gắn slide không tồn tại. Vừa tải slide mới thì chạy: npm run slide:ke-khai');
  assert.deepEqual([...DANG_SUA].filter((bo) => !hong[bo]), [], 'Bộ này đã hết lệch, xoá khỏi DANG_SUA');
});

test('phép so tiêu đề bắt mục giảng đứng sai hình', () => {
  const S = ['Bìa', 'What you build', 'Setup', 'Done when'];
  assert.equal(giangLech(S, ['Khác', 'What you build', 'Setup', 'Done when']), null);
  assert.match(giangLech(S, ['Bìa', 'The signal', 'The rules', 'Done when']), /trang 2 .*trang 3/);
  assert.match(giangLech(S, S.slice(0, 3)), /4 trang, giảng 3 mục/);
});

test('phép kiểm khối mã trống', () => {
  assert.equal(khoiMaTrong('<span class="ln"> </span><span class="ln">  …</span><span class="ln">);</span>'), true);
  assert.equal(khoiMaTrong('<span class="ln">404</span>'), false);
});

test('mỗi mục giảng nói đúng slide phía trên', { timeout: 120_000 }, () => {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--tieu-de'], { cwd: GOC, env: { ...process.env, NODE_TEST_CONTEXT: '' }, maxBuffer: 64e6 });
  assert.equal(r.status, 0, String(r.stderr).slice(-600));
  const { so, ra } = JSON.parse(String(r.stdout).split('@@').pop());
  assert.ok(so > 900, `chỉ so được ${so} bộ, phép kiểm đang bỏ sót`);
  assert.deepEqual(ra, [], 'Sửa giang/<bộ>.mjs cho khớp scripts/slides-src/<bộ>.mjs, hoặc sửa bộ slide nếu khối mã trống');
});
