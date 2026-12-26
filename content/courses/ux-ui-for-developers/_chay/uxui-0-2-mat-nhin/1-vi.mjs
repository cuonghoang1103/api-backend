// Tính độ sáng tương đối và tỉ lệ tương phản WCAG 2.2 cho màn hình trước và sau trong Bài 0.2.
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const [light, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

const fmt = (n, d) => n.toFixed(d).replace('.', ',');

const checks = [
  ['Trước · chữ phụ',      '#9ca3af', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['Trước · nút chính',    '#ffffff', '#34d399', 4.5, 'WCAG AA 1.4.3'],
  ['Trước · nút chia sẻ',  '#ffffff', '#f59e0b', 4.5, 'WCAG AA 1.4.3'],
  ['Sau   · chữ thân bài', '#1d2320', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['Sau   · chữ phụ',      '#59625d', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['Sau   · nút chính',    '#ffffff', '#0f6e56', 4.5, 'WCAG AA 1.4.3'],
  ['Sau   · viền nút phụ', '#767e79', '#ffffff', 3.0, 'WCAG AA 1.4.11'],
];

for (const [label, fg, bg, min, rule] of checks) {
  const ratio = contrastRatio(fg, bg);
  const status = ratio >= min ? 'đạt' : 'chưa đạt';
  console.log(
    `${label.padEnd(22)} ${fg} trên ${bg}  ${fmt(ratio, 2).padStart(5)}:1  ${status.padEnd(8)} (${rule}, cần từ ${fmt(min, 1)}:1)`
  );
}
