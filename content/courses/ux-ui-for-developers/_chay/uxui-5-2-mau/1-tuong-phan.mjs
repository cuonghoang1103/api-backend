// Tính tỉ lệ tương phản WCAG 2.x cho các cặp màu hỏng vs đã sửa trong giao diện thật.
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toLinear = (c8) => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pairs = [
  ['broken  muted text  ', '#9ca3af', '#ffffff', 4.5],
  ['broken  green button', '#ffffff', '#22c55e', 4.5],
  ['broken  warning text', '#eab308', '#ffffff', 4.5],
  ['broken  input border', '#cbd5e1', '#ffffff', 3.0],
  ['fixed   muted text  ', '#4b5563', '#ffffff', 4.5],
  ['fixed   blue button ', '#ffffff', '#1d4ed8', 4.5],
  ['fixed   warning text', '#854d0e', '#fef9c3', 4.5],
  ['fixed   input border', '#767676', '#ffffff', 3.0],
];

for (const [label, fg, bg, min] of pairs) {
  const r = contrast(fg, bg);
  console.log(`${label}  ${fg}/${bg}  ${r.toFixed(2).padStart(5)}:1  ${r >= min ? 'PASS' : 'FAIL'} (>=${min.toFixed(1)})`);
}
