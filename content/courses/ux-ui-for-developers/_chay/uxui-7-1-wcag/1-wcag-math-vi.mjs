// chay/1-wcag-math-vi.mjs — Số tiêu chí WCAG 2.x và tỉ lệ tương phản (tiếng Việt, chỉ dùng thư viện chuẩn Node)

const versions = [
  { ver: 'WCAG 2.0 (2008)', a: 25, aa: 13, aaa: 23 },
  { ver: 'WCAG 2.1 (2018)', a: 30, aa: 20, aaa: 28 },
  { ver: 'WCAG 2.2 (2023)', a: 31, aa: 24, aaa: 31 },
];

console.log('Số tiêu chí hiệu lực của từng bản WCAG 2.x');
for (const v of versions) {
  const targetAA = v.a + v.aa;
  const total = targetAA + v.aaa;
  console.log(
    `${v.ver}  A: ${String(v.a).padStart(2)}  AA: ${String(v.aa).padStart(2)}  AAA: ${String(v.aaa).padStart(2)}  | Mục tiêu AA (A + AA): ${targetAA}  Tổng: ${total}`
  );
}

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
const soVi = (n) => n.toFixed(2).replace('.', ',');

const pairs = [
  { label: 'Xám nhạt trên nền trắng ', fg: '#94a3b8', bg: '#ffffff' },
  { label: 'Xám vừa trên nền trắng  ', fg: '#64748b', bg: '#ffffff' },
  { label: 'Xám đậm trên nền trắng  ', fg: '#475569', bg: '#ffffff' },
  { label: 'Mực tối trên nền trắng  ', fg: '#1e293b', bg: '#ffffff' },
  { label: 'Trắng trên nút xanh ngọc', fg: '#ffffff', bg: '#0f6e56' },
];

console.log('');
console.log('Tỉ lệ tương phản theo WCAG 1.4.3 (AA) và 1.4.6 (AAA)');
for (const p of pairs) {
  const r = contrast(p.fg, p.bg);
  const aaNormal = r >= 4.5 ? 'Đạt' : 'Rớt';
  const aaLarge = r >= 3.0 ? 'Đạt' : 'Rớt';
  const aaaNormal = r >= 7.0 ? 'Đạt' : 'Rớt';
  console.log(
    `${p.label}  ${p.fg} / ${p.bg}  ${soVi(r).padStart(5)}:1  AA (4,5): ${aaNormal}  Chữ lớn (3,0): ${aaLarge}  AAA (7,0): ${aaaNormal}`
  );
}
