// Tinh do tuong phan WCAG 2.2 cho ba bac chu tren nen sang (#ffffff) va nen toi (#1c2225).
// Ban tieng Viet, dung dau phay thap phan.

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const fmtVi = (n) => n.toFixed(2).replace('.', ',');

const rows = [
  { mode: 'Nền sáng', bg: '#ffffff', role: 'Chữ chính',        fg: '#1d2320' },
  { mode: 'Nền sáng', bg: '#ffffff', role: 'Chữ phụ (dịu AA)', fg: '#59625d' },
  { mode: 'Nền sáng', bg: '#ffffff', role: 'Chữ mờ (sát mốc)', fg: '#6b746f' },
  { mode: 'Nền sáng', bg: '#ffffff', role: 'Quá mờ',           fg: '#9aa39e' },
  { mode: 'Nền tối ', bg: '#1c2225', role: 'Chữ chính',        fg: '#e9ecea' },
  { mode: 'Nền tối ', bg: '#1c2225', role: 'Chữ phụ (dịu AA)', fg: '#a5afa9' },
  { mode: 'Nền tối ', bg: '#1c2225', role: 'Quá mờ',           fg: '#606b6f' },
];

for (const r of rows) {
  const ratio = contrast(r.fg, r.bg);
  const status = ratio >= 7 ? 'đạt AAA và AA' : ratio >= 4.5 ? 'đạt AA' : 'chưa đạt AA';
  console.log(
    `${r.mode} | ${r.role.padEnd(16)} | ${r.fg} trên ${r.bg} | ${fmtVi(ratio).padStart(5)}:1 | ${status}`
  );
}
