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
const DANG_SUA = new Set([
  'academy/AUTH/v1/auth-06-2', 'academy/AUTH/v1/auth-06-3', 'academy/AUTH/v1/auth-06-4', 'academy/AUTH/v1/auth-06-5',
  'academy/AUTH/v1/auth-07-2', 'academy/AUTH/v1/auth-07-3', 'academy/AUTH/v1/auth-07-4', 'academy/AUTH/v1/auth-07-5',
  'academy/AUTH/v1/auth-08-1', 'academy/AUTH/v1/auth-08-2', 'academy/AUTH/v1/auth-08-3', 'academy/AUTH/v1/auth-08-4',
  'academy/AUTH/v1/auth-08-5', 'academy/AUTH/v1/auth-09-1', 'academy/AUTH/v1/auth-09-2', 'academy/AUTH/v1/auth-09-3',
  'academy/AUTH/v1/auth-09-4', 'academy/AUTH/v1/auth-09-5', 'academy/AUTH/v1/auth-10-1', 'academy/AUTH/v1/auth-10-2',
  'academy/AUTH/v1/auth-10-3', 'academy/AUTH/v1/auth-10-4', 'academy/AUTH/v1/auth-10-5', 'academy/AUTH/v1/auth-11-1',
  'academy/AUTH/v1/auth-11-2', 'academy/AUTH/v1/auth-11-3', 'academy/AUTH/v1/auth-11-4', 'academy/AUTH/v1/auth-11-5',
  'academy/AUTH/v1/auth-12-1', 'academy/AUTH/v1/auth-12-2', 'academy/AUTH/v1/auth-12-3', 'academy/AUTH/v1/auth-12-4',
  'academy/AUTH/v1/auth-12-5', 'academy/AUTH/v1/auth-lab-8', 'academy/TS/v1/ts-08-4', 'academy/TS/v1/ts-09-1',
  'academy/TS/v1/ts-09-2', 'academy/TS/v1/ts-09-3', 'academy/TS/v1/ts-09-4',
]);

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
