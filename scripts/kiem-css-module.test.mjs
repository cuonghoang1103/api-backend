// CSS module phải "thuần": mỗi bộ chọn có ít nhất một lớp/id của tệp. Next chỉ báo lỗi này lúc `next build` (tsc và test khác đều xanh),
// nên một dòng `li[data-x] b` làm hỏng cả lượt dựng ảnh sau 3 phút (CSSTHUAN2412). Dùng đúng bộ luật Next mang theo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend');
const can = createRequire(path.join(FE, 'package.json'));
const postcss = can('postcss');
const thuan = can('next/dist/compiled/postcss-modules-local-by-default');
const soat = (css, from) => { postcss([thuan({ mode: 'pure' })]).process(css, { from, map: false }).css; };

function* tep(thu) {
  for (const t of fs.readdirSync(thu, { withFileTypes: true })) {
    const p = path.join(thu, t.name);
    if (t.isDirectory()) { if (t.name !== 'node_modules') yield* tep(p); } else if (/\.module\.css$/.test(t.name)) yield p;
  }
}

test('bộ kiểm bắt được bộ chọn không thuần', () => {
  assert.throws(() => soat("li[data-x='1'] b { color: red }", 'thu.module.css'), /not pure/);
  assert.doesNotThrow(() => soat(".ds li[data-x='1'] b { color: red }", 'thu.module.css'));
});

test('mọi *.module.css của web đều thuần', () => {
  const loi = []; let so = 0;
  for (const p of tep(path.join(FE, 'src'))) { so++; try { soat(fs.readFileSync(p, 'utf8'), p); } catch (e) { loi.push(`${path.relative(FE, p)}: ${e.reason || e.message}`); } }
  assert.ok(so > 50, `chỉ thấy ${so} tệp`);
  assert.deepEqual(loi, []);
});
