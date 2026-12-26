// chay/1-vi.mjs — Tính tỉ lệ tương phản WCAG 2.1 cho bảng màu dark mode (tiếng Việt).
// Chạy: node chay/1-vi.mjs

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const fmt = (n) => n.toFixed(2).replace('.', ',');

const rows = [
  ['Đen tuyền và trắng tinh', '#ffffff', '#000000', 'quá gắt, dễ loá viền chữ'],
  ['Nền than và chữ trắng ngà', '#e6eae8', '#14181a', 'đạt AA và AAA, dịu mắt'],
  ['Nền than và chữ phụ', '#9fa9a4', '#14181a', 'đạt AA và AAA, trên ngưỡng 4,5:1'],
  ['Màu nhấn sáng trên nền trắng', '#0f6e56', '#ffffff', 'đạt AA trên nền sáng'],
  ['Cùng màu nhấn đó trên nền tối', '#0f6e56', '#14181a', 'rớt AA, dưới 4,5:1'],
  ['Màu nhấn nâng sáng trên nền tối', '#5ec4a2', '#14181a', 'đạt AA và AAA trên nền tối'],
  ['Chữ trắng trên màu nhấn nâng sáng', '#ffffff', '#5ec4a2', 'rớt AA, dưới 4,5:1'],
  ['Chữ tối trên màu nhấn nâng sáng', '#0e1412', '#5ec4a2', 'đạt AA và AAA trên nút'],
];

for (const [label, fg, bg, note] of rows) {
  const r = contrast(fg, bg);
  console.log(`${label} (${fg} trên ${bg}): ${fmt(r)}:1 (${note})`);
}
