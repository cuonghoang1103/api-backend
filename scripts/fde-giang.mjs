/**
 * fde-giang.mjs — SINH phần "học theo slide" của khoá forward-deployed-engineer từ chính các deck scripts/slides-src/fde-*.mjs
 * (lời giảng `g` nằm trong deck ⇒ số slide, tiêu đề và lời giảng không thể lệch nhau).
 *   node scripts/fde-giang.mjs          ⇒ ghi content/courses/forward-deployed-engineer/giang/<deck>.mjs + index.mjs
 *   node scripts/fde-giang.mjs --kho    ⇒ chỉ kiểm, thoát 1 nếu tệp sinh ra khác tệp đang có
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SRC = path.resolve('scripts/slides-src'), RA = path.resolve('content/courses/forward-deployed-engineer/giang'), KHO = process.argv.includes('--kho');
const ds = fs.readdirSync(SRC).filter((f) => /^fde-\d\d-\w+\.mjs$/.test(f)).sort();
let lech = 0;
const ghi = (ten, chu) => {
  const p = path.join(RA, ten), cu = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  if (cu === chu) return;
  lech++; console.log(`${KHO ? '✗ lệch' : '✓ ghi'} ${ten}`);
  if (!KHO) { fs.mkdirSync(RA, { recursive: true }); fs.writeFileSync(p, chu); }
};
const s = (x) => `'${String(x).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
const muc = [];
for (const f of ds) {
  const { deck, bai, giang } = await import(pathToFileURL(path.join(SRC, f)).href);
  if (f !== `${deck.key}.mjs`) throw new Error(`${f}: deck.key là ${deck.key}`);
  ghi(f, `/** SINH bởi scripts/fde-giang.mjs từ scripts/slides-src/${f}. Đừng sửa tay. */\nimport { walkFde } from '../_slides.mjs';\n\nexport default walkFde(${s(deck.key)}, ${s(bai.ten[0])}, ${s(bai.ten[1])}, [\n${giang.map(([n, a, b, en, vi]) => `  [${n}, ${s(a)}, ${s(b)},\n    ${s(en)},\n    ${s(vi)}],`).join('\n')}\n]);\n`);
  muc.push([bai.slug, deck.key]);
}
const ten = (k) => k.replace(/-/g, '_');
ghi('index.mjs', `/** SINH bởi scripts/fde-giang.mjs. Slug bài ⇒ phần slide đặt trước bài đọc (bài chưa có slide thì không có ở đây). */\n${muc.map(([, k]) => `import ${ten(k)} from './${k}.mjs';`).join('\n')}\n\nexport const GIANG = {\n${muc.map(([g, k]) => `  '${g}': ${ten(k)},`).join('\n')}\n};\n`);
console.log(`${ds.length} deck · ${lech} tệp ${KHO ? 'lệch' : 'đổi'}`);
if (KHO && lech) process.exit(1);
