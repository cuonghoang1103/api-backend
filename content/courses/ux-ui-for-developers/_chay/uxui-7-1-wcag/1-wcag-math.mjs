// chay/1-wcag-math.mjs — Exact WCAG 2.x criterion totals and contrast ratio math (Node stdlib only)

const versions = [
  { ver: 'WCAG 2.0 (2008)', a: 25, aa: 13, aaa: 23, note: 'baseline' },
  { ver: 'WCAG 2.1 (2018)', a: 30, aa: 20, aaa: 28, note: '+17 criteria (mobile, low vision, cognitive)' },
  { ver: 'WCAG 2.2 (2023)', a: 31, aa: 24, aaa: 31, note: '+9 added, 4.1.1 Parsing removed' },
];

console.log('=== WCAG 2.x active success criteria ===');
for (const v of versions) {
  const targetAA = v.a + v.aa;
  const total = targetAA + v.aaa;
  console.log(
    `${v.ver}  A: ${String(v.a).padStart(2)}  AA: ${String(v.aa).padStart(2)}  AAA: ${String(v.aaa).padStart(2)}  | AA target (A+AA): ${targetAA}  Total: ${total}`
  );
}

// WCAG 2.x relative luminance & contrast ratio
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const linearize = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (fg, bg) => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pairs = [
  { label: 'Muted grey on white   ', fg: '#94a3b8', bg: '#ffffff' },
  { label: 'Medium grey on white  ', fg: '#64748b', bg: '#ffffff' },
  { label: 'Slate text on white   ', fg: '#475569', bg: '#ffffff' },
  { label: 'Dark ink on white     ', fg: '#1e293b', bg: '#ffffff' },
  { label: 'White on teal button  ', fg: '#ffffff', bg: '#0f6e56' },
];

console.log('');
console.log('=== Contrast ratio (WCAG 1.4.3 AA / 1.4.6 AAA) ===');
for (const p of pairs) {
  const r = contrast(p.fg, p.bg);
  const aaNormal = r >= 4.5 ? 'PASS' : 'FAIL';
  const aaLarge = r >= 3.0 ? 'PASS' : 'FAIL';
  const aaaNormal = r >= 7.0 ? 'PASS' : 'FAIL';
  console.log(
    `${p.label} ${p.fg} / ${p.bg}  ${r.toFixed(2).padStart(5)}:1  AA(4.5): ${aaNormal}  Large(3.0): ${aaLarge}  AAA(7.0): ${aaaNormal}`
  );
}
