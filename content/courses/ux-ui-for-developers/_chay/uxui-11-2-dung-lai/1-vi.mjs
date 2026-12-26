// Kiểm tra tương phản WCAG 2.2 và lưới khoảng cách 4px (bản tiếng Việt)
function toLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * toLinear((n >> 16) & 255) + 0.7152 * toLinear((n >> 8) & 255) + 0.0722 * toLinear(n & 255);
}
function contrast(fg, bg) {
  const a = lum(fg), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const fmt = (n) => n.toFixed(2).replace('.', ',');

const pairs = [
  ['Chữ cứng trên nền tối', '#1d2320', '#1c2225'],
  ['Chữ phụ cứng trên nền tối', '#59625d', '#1c2225'],
  ['Biến --ink (nền sáng)', '#1d2320', '#ffffff'],
  ['Biến --ink (nền tối)', '#e9ecea', '#1c2225'],
  ['Nút --accent (nền sáng)', '#ffffff', '#0f6e56'],
  ['Nút --accent (nền tối)', '#14181a', '#6fd0ae'],
];
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  console.log(`${label.padEnd(28)} ${fmt(r).padStart(5)}:1  ${r >= 4.5 ? 'đạt AA' : 'không đạt AA'}`);
}
for (const [name, px, tw] of [['Đệm trong', 24, 'p-6'], ['Khoảng cách', 13, 'gap-3'], ['Chiều cao nút', 44, 'min-h-11']]) {
  const snap = Math.round(px / 4) * 4;
  console.log(`${name.padEnd(14)} ${px}px  ${px % 4 === 0 ? 'đúng lưới 4px' : `quy về ${snap}px`} (${tw})`);
}
