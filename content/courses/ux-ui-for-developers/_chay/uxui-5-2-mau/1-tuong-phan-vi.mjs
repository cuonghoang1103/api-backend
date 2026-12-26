// Tính tỉ lệ tương phản WCAG 2.2 cho bốn cặp màu hỏng và bốn cặp đã sửa (bản tiếng Việt).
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

const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const pairs = [
  ['Hỏng  chữ phụ      ', '#9ca3af', '#ffffff', 4.5],
  ['Hỏng  nút xanh lá  ', '#ffffff', '#22c55e', 4.5],
  ['Hỏng  chữ cảnh báo ', '#eab308', '#ffffff', 4.5],
  ['Hỏng  viền ô nhập  ', '#cbd5e1', '#ffffff', 3.0],
  ['Sửa   chữ phụ      ', '#4b5563', '#ffffff', 4.5],
  ['Sửa   nút xanh     ', '#ffffff', '#1d4ed8', 4.5],
  ['Sửa   chữ cảnh báo ', '#854d0e', '#fef9c3', 4.5],
  ['Sửa   viền ô nhập  ', '#767676', '#ffffff', 3.0],
];

for (const [label, fg, bg, min] of pairs) {
  const r = contrast(fg, bg);
  const status = r >= min ? 'đạt  ' : 'trượt';
  console.log(`${label} ${fg} trên ${bg}  ${vn(r, 2).padStart(5)}:1  ${status} (cần từ ${vn(min, 1)}:1)`);
}
