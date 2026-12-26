// chay/2-vi.mjs — Tính tỉ lệ tương phản WCAG 2.1 cho nút thanh toán trước và sau khi sửa (xuất tiếng Việt).
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const so = (n) => n.toFixed(2).replace('.', ',');

const pairs = [
  ['Nút cũ đang tắt (#9ca3af trên #e5e7eb)', '#9ca3af', '#e5e7eb', true],
  ['Nút chính mới (#ffffff trên #0f6e56)', '#ffffff', '#0f6e56', false],
  ['Dòng báo lỗi mới (#a33b1f trên #fbe9e2)', '#a33b1f', '#fbe9e2', false],
];

for (const [label, fg, bg, disabled] of pairs) {
  const r = contrastRatio(fg, bg);
  const status = disabled
    ? 'khó đọc (nút đang tắt được miễn WCAG 1.4.3)'
    : r >= 4.5
      ? 'đạt chuẩn AA (từ 4,5:1)'
      : 'chưa đạt chuẩn AA (dưới 4,5:1)';
  console.log(`${label}: ${so(r)}:1, ${status}`);
}
