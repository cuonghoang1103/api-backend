/** npx tsx --test frontend/src/components/nguoi-dung/muc.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { docMuc, mucCuaToi, NHAN_MUC } from './muc';

const css = readFileSync(new URL('./nguoiDung.module.css', import.meta.url), 'utf8');
const sang = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const tuongPhan = (a: string, b: string) => { const [x, y] = [sang(a), sang(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

it('mọi mức: tên và ánh kim đọc được (AA 4,5:1) trên nền thẻ sáng và tối', () => {
  const goc = [...css.matchAll(/([^{}]*\.muc[^{}]*)\{([^}]*--chu1[^}]*)\}/g)]; let n = 0;
  for (const [, chon, than] of goc) {
    const nen = chon.includes('theme-dark') ? ['#0b0b12', '#1c1c27', '#242526'] : ['#ffffff', '#f7f7f9', '#f0eff5'];
    for (const bien of ['--chu1', '--chu2', '--quet']) { const mau = new RegExp(`${bien}:\\s*(#[0-9a-f]{6})`).exec(than)![1]; for (const x of nen) { n++; assert.ok(tuongPhan(mau, x) >= 4.5, `${chon.trim()} ${bien} ${mau} trên ${x}: ${tuongPhan(mau, x).toFixed(2)}`); } }
  }
  assert.equal(n, 8 * 3 * 3);
});
it('chuyển động chỉ dùng transform và opacity; có luật giảm chuyển động; chỉ chạy khi đang hiện', () => {
  for (const [, ten, than] of css.matchAll(/@keyframes (\w+) \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)) for (const [, p] of than.matchAll(/([a-z-]+)\s*:/g)) assert.ok(['transform', 'opacity'].includes(p), `${ten}: ${p}`);
  assert.match(css, /prefers-reduced-motion: reduce/); assert.match(css, /html\.reduce-motion/);
  for (const d of css.split('\n').filter((l) => /animation: /.test(l) && !/none/.test(l))) assert.match(d, /\[data-chay\]/, d);
});
it('đọc mức: dữ liệu lạ hoặc thiếu là người thường, backend cũ chỉ có isPro là Pro', () => {
  assert.equal(docMuc(null), null); assert.equal(docMuc({ muc: 'la' as never }), null); assert.equal(docMuc({ isPro: true }), 'pro'); assert.equal(docMuc({ muc: 'quan-tri', isPro: true }), 'quan-tri');
  assert.equal(mucCuaToi({ isAdmin: false, effective: true, lifetime: true }), 'vinh-vien'); assert.equal(mucCuaToi({ isAdmin: true, effective: true }), 'quan-tri'); assert.equal(mucCuaToi({ effective: false }), null);
  for (const n of Object.values(NHAN_MUC)) for (const x of [n.ngan, n.day]) assert.ok(x.vi && x.en);
});
