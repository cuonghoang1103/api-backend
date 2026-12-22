/** Phong cách Cổ điển và danh sách phong cách. npx tsx --test frontend/src/components/sach-hoc/coDien.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { MA_VO, PHONG_CACH, docGiaTri, tenPhongCach } from '../../lib/voGiaoDien';

const doc = (f: string) => readFileSync(`frontend/src/${f}`, 'utf8');
const css = doc('components/sach-hoc/coDien.module.css');

test('mọi tên lớp coDien.module.css bắt theo còn tồn tại', () => {
  const nguon = ['course', 'sodo'].map((f) => doc(`components/sach-hoc/${f}.module.css`)).join('\n');
  const dung = [...new Set([...css.matchAll(/\*='_([A-Za-z0-9_]+?)_'/g)].map((m) => m[1]))];
  assert.ok(dung.length > 50);
  assert.deepEqual(dung.filter((n) => !new RegExp(`\\.${n}\\b`).test(nguon)), []);
  assert.doesNotMatch(css, /dark:|gradient/);
});

test('tương phản ≥ 4,5:1 ở cả ba khoá, hai nền', () => {
  const sang = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ti = (a: string, b: string) => { const [x, y] = [sang(a), sang(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const khoi = (dau: string) => { const i = css.indexOf(dau); assert.ok(i >= 0, dau); return Object.fromEntries([...css.slice(i, css.indexOf('}', i)).matchAll(/(--lh-[\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]])); };
  for (const [nen, tien] of [['\n.coDien.coDien {', '\n.'], ['\n:global(html.theme-dark) .coDien.coDien {', '\n:global(html.theme-dark) .']] as const) for (const k of ['nhat', 'anh', 'trung']) {
    const v = { ...khoi(nen), ...khoi(`${tien}${k}.${k} {`) } as Record<string, string>;
    for (const b of ['--lh-bg', '--lh-surface', '--lh-surface-2']) for (const c of ['--lh-ink', '--lh-ink-2', '--lh-ink-3', '--lh-accent', '--lh-good', '--lh-bad']) assert.ok(ti(v[c], v[b]) >= 4.5, `${k} ${c} trên ${b}: ${ti(v[c], v[b]).toFixed(2)}`);
    assert.ok(ti(v['--lh-accent-ink'], v['--lh-accent']) >= 4.5, k);
  }
});

test('phong cách học: mỗi khoá có Cổ điển, tên đủ hai thứ tiếng, mã lạ bị bỏ qua', () => {
  for (const [k, ds] of Object.entries(PHONG_CACH)) {
    assert.ok(ds.some((p) => p.ma === 'cu' && p.ten.vi === 'Cổ điển'), k);
    assert.equal(new Set(ds.map((p) => p.ma)).size, ds.length);
    for (const p of ds) { assert.ok(MA_VO.includes(p.ma)); for (const x of [p.ten.vi, p.ten.en, p.mo.vi, p.mo.en]) assert.ok(x); }
  }
  assert.deepEqual([tenPhongCach('nhat', 'moi'), tenPhongCach('anh', 'moi'), tenPhongCach('trung', 'moi'), tenPhongCach('anh', 'cu', 'en')], ['Nhà ga', 'Phòng đĩa than', 'Tủ trăm chữ', 'Classic']);
  assert.equal(docGiaTri('ba'), null);
});

test('nút Phong cách học nằm trên thanh trên cùng; người học không còn thấy chữ "giao diện cũ / mới"', () => {
  const trang = doc('components/sach-hoc/CoursePage.tsx');
  assert.ok(trang.indexOf('nutPhongCach?.(') > trang.indexOf('className={s.barInner}') && trang.indexOf('nutPhongCach?.(') < trang.indexOf('<nav className={tocOpen'));
  for (const f of ['NutPhongCach', 'NutVoGiaoDien', 'VoMoi']) assert.doesNotMatch(doc(`components/language/vo/${f}.tsx`).replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /giao diện (cũ|mới)|(old|new) design/i, f);
});
