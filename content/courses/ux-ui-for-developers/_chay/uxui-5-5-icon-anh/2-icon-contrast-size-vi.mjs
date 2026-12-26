// chay/2-icon-contrast-size-vi.mjs — Tương phản icon WCAG 1.4.11 và tỉ lệ phóng nét

function linearize(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const soVi = (n, d) => n.toFixed(d).replace('.', ',');

const pairs = [
  { label: 'Nền sáng: xám nhạt', fg: '#9ca3af', bg: '#ffffff' },
  { label: 'Nền sáng: chữ phụ', fg: '#59625d', bg: '#ffffff' },
  { label: 'Nền sáng: chữ chính', fg: '#1d2320', bg: '#ffffff' },
  { label: 'Nền tối: xám mờ', fg: '#525b60', bg: '#1c2225' },
  { label: 'Nền tối: chữ phụ', fg: '#a5afa9', bg: '#1c2225' },
];

console.log('Tương phản phi văn bản WCAG 1.4.11 (mức AA >= 3,0:1)');
for (const p of pairs) {
  const cr = contrast(p.fg, p.bg);
  const kq = cr >= 3 ? 'đạt AA' : 'không đạt';
  console.log(`${p.label.padEnd(20)} ${p.fg} trên ${p.bg}: ${soVi(cr, 2)}:1 (${kq})`);
}

console.log('');
console.log('Độ dày nét khi đổi cỡ icon 24x24 (nét gốc 2,0 px)');
for (const size of [16, 20, 24, 32, 48]) {
  const scaled = (2.0 * size) / 24;
  console.log(`Hiển thị ${String(size).padStart(2)} px: nét thực tế ${soVi(scaled, 2)} px`);
}
