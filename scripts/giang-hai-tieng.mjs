/**
 * giang-hai-tieng.mjs — SINH phần "học theo slide" từ chính các deck hai thứ tiếng (khuôn scripts/slides-src/_fde-chung.mjs, _py-chung.mjs, _rag-chung.mjs).
 * Chỉ sinh cho deck đã có ảnh trên R2 (có trong scripts/so-slide.json); deck đang soạn thì bỏ qua, không gắn ảnh 404 vào bài.
 * Lời giảng `g` nằm trong deck ⇒ số slide, tiêu đề và lời giảng không thể lệch nhau.
 *   node scripts/giang-hai-tieng.mjs [fde|py|rag|lx]      ⇒ ghi content/courses/<khoá>/giang/<deck>.mjs + index.mjs
 *   node scripts/giang-hai-tieng.mjs [fde|py|rag|lx] --kho    ⇒ chỉ kiểm, thoát 1 nếu tệp sinh ra khác tệp đang có
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KHOA = { fde: 'forward-deployed-engineer', py: 'python', rag: 'rag-vector-search', lx: 'linux-bash' };   // lx: chỉ Chương 18 (lx-18-N); lx-NN là slide cả chương, kiểu cũ
const KHO = process.argv.includes('--kho'), chon = process.argv.slice(2).filter((x) => KHOA[x]), SRC = path.resolve('scripts/slides-src');
const s = (x) => `'${String(x).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`, ten = (k) => k.replace(/-/g, '_');
let lech = 0;
const CO = new Set(Object.keys(JSON.parse(fs.readFileSync('scripts/so-slide.json', 'utf8'))).map((x) => x.split('/').pop()));
for (const ma of chon.length ? chon : Object.keys(KHOA)) {
  const RA = path.resolve('content/courses', KHOA[ma], 'giang');
  const ghi = (tep, chu) => {
    const p = path.join(RA, tep), cu = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    if (cu === chu) return;
    lech++; console.log(`${KHO ? '✗ lệch' : '✓ ghi'} ${ma}/${tep}`);
    if (!KHO) { fs.mkdirSync(RA, { recursive: true }); fs.writeFileSync(p, chu); }
  };
  const moi = fs.readdirSync(SRC).filter((f) => new RegExp(`^${ma}-\\d\\d-\\w+\\.mjs$`).test(f)).sort(), ds = moi.filter((f) => CO.has(f.slice(0, -4)) && CO.has(`${f.slice(0, -4)}-vi`)), muc = [];
  if (moi.length > ds.length) console.log(`${ma}: bỏ qua ${moi.length - ds.length} deck chưa lên R2`);
  if (!ds.length) continue;
  const viet = [];
  for (const f of ds) {
    const { deck, bai, giang } = await import(pathToFileURL(path.join(SRC, f)).href);
    if (f !== `${deck.key}.mjs`) throw new Error(`${f}: deck.key là ${deck.key}`);
    viet.push([f, `/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/${f}. Đừng sửa tay. */\nimport { walk } from '../_slides.mjs';\n\nexport default walk(${s(deck.key)}, ${s(bai.ten[0])}, ${s(bai.ten[1])}, [\n${giang.map(([n, a, b, en, vi]) => `  [${n}, ${s(a)}, ${s(b)},\n    ${s(en)},\n    ${s(vi)}],`).join('\n')}\n]);\n`]);
    muc.push([bai.slug, deck.key]);
  }
  viet.forEach((v) => ghi(...v));
  ghi('index.mjs', `/** SINH bởi scripts/giang-hai-tieng.mjs. Slug bài ⇒ phần slide đặt trước bài đọc (bài chưa có slide thì không có ở đây). */\n${muc.map(([, k]) => `import ${ten(k)} from './${k}.mjs';`).join('\n')}\n\nexport const GIANG = {\n${muc.map(([g, k]) => `  '${g}': ${ten(k)},`).join('\n')}\n};\n`);
  console.log(`${ma}: ${ds.length} deck`);
}
if (KHO && lech) process.exit(1);
