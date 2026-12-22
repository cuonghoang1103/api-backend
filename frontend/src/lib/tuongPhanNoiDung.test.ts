/** WEB-46: chữ trong khối Markdown (`.case-study-body`) đọc được ở cả nền sáng lẫn nền tối (≥ 4,5:1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
const bien = (khoi: string) => Object.fromEntries([...khoi.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const SANG = bien(css.slice(0, css.indexOf('--bg-primary: #18191a')));
const TOI = bien(css.slice(css.indexOf('.force-dark {'), css.indexOf('}', css.indexOf('.force-dark {'))));
const sang = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tuongPhan = (a: string, b: string) => { const [x, y] = [sang(a), sang(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('không còn màu chữ viết cứng ngoài khối code, và mọi biến dùng đều đạt 4,5:1', () => {
  const khoi = css.slice(css.indexOf('/* ── Wrapper & headings'), css.indexOf('Premium Projects page — ambient'));
  const mau = new Set<string>();
  for (const m of khoi.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/\bpre\b(?!\))|hljs|li::marker/.test(m[1])) continue; // khối code có nền tối riêng; dấu đầu dòng là trang trí
    for (const c of m[2].matchAll(/(?<![\w-])color:\s*([^;]+);/g)) if (!/inherit|currentColor/.test(c[1])) mau.add(c[1].trim());
  }
  assert.ok(mau.size >= 5);
  for (const c of mau) {
    const ten = /^var\((--[\w-]+)\)$/.exec(c)?.[1];
    assert.ok(ten, `màu viết cứng: ${c}`);
    for (const [nen, b] of [['sáng', SANG], ['tối', TOI]] as const)
      for (const n of ['--bg-primary', '--bg-card']) assert.ok(tuongPhan(b[ten!], b[n]) >= 4.5, `${ten} trên ${n} nền ${nen}: ${tuongPhan(b[ten!], b[n]).toFixed(2)}`);
  }
});

test('trang phỏng vấn không dùng tông chữ viết cho nền tối', () => {
  for (const f of ['InterviewHomeClient.tsx', 'history/page.tsx', 'drill/page.tsx', 'session/[id]/page.tsx', 'report/[id]/page.tsx']) {
    const s = fs.readFileSync(new URL(`../app/interview/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /\btext-(amber|emerald|sky|red|lime|orange|violet)-(200|300|400)\b/, f);
  }
});
