// Tính tỉ lệ tương phản WCAG 2.1 (SC 1.4.3 và 1.4.11) cho màu form phổ biến — bản tiếng Việt.
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = hex.slice(1);
  return 0.2126 * lin(parseInt(n.slice(0, 2), 16)) +
    0.7152 * lin(parseInt(n.slice(2, 4), 16)) +
    0.0722 * lin(parseInt(n.slice(4, 6), 16));
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const soVi = (v, d) => v.toFixed(d).replace('.', ',');

const rows = [
  ['Gợi ý xám #9ca3af trên #fff', '#9ca3af', '#ffffff', 4.5, '1.4.3'],
  ['Viền mờ #d1d5db trên #fff', '#d1d5db', '#ffffff', 3.0, '1.4.11'],
  ['Viền đã sửa #767676 trên #fff', '#767676', '#ffffff', 3.0, '1.4.11'],
  ['Nhãn #1d2320 trên #fff', '#1d2320', '#ffffff', 4.5, '1.4.3'],
  ['Đỏ tươi #ef4444 trên #fff', '#ef4444', '#ffffff', 4.5, '1.4.3'],
  ['Lỗi đã sửa #a33b1f trên #fff', '#a33b1f', '#ffffff', 4.5, '1.4.3'],
  ['Lỗi nền tối #f2a08a trên #1c2225', '#f2a08a', '#1c2225', 4.5, '1.4.3'],
];

for (const [name, fg, bg, min, sc] of rows) {
  const r = ratio(fg, bg);
  const kq = r >= min ? 'đạt  ' : 'trượt';
  console.log(`${name.padEnd(34)} ${soVi(r, 2).padStart(5)}:1  ${kq} (${sc} cần từ ${soVi(min, 1)})`);
}
