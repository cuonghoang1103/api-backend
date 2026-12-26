// chay/3-vi.mjs — Đo tỉ lệ tương phản WCAG 2.1/2.2 cho CSS Vòng 1 (hỏng) và Vòng 2 (đã sửa)
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const ratio = (fg, bg) => {
  const l1 = lum(fg);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const checks = [
  { label: 'Nút chính mờ (V1)',          fg: '#7a857f', bg: '#e6e8e5', px: 14, minH: 30 },
  { label: 'Nút chính rõ (V2)',          fg: '#ffffff', bg: '#0f6e56', px: 16, minH: 48 },
  { label: 'Chữ gợi ý thay nhãn (V1)',   fg: '#9ca3af', bg: '#ffffff', px: 14, minH: null },
  { label: 'Nhãn luôn hiện (V2)',        fg: '#1d2320', bg: '#ffffff', px: 14, minH: null },
  { label: 'Khung báo lỗi tại chỗ (V2)', fg: '#8f2d14', bg: '#fbe9e2', px: 14, minH: null },
];

console.log('Thành phần                  Tương phản  WCAG AA (4,5:1)  Chiều cao vùng bấm');
for (const c of checks) {
  const r = ratio(c.fg, c.bg);
  const aa = r >= 4.5 ? 'Đạt' : 'Trượt';
  const hit = c.minH == null
    ? 'không phải vùng bấm'
    : c.minH >= 44
      ? `${c.minH}px (đạt ngưỡng chạm thoải mái)`
      : c.minH >= 24
        ? `${c.minH}px (đạt 2.5.8 AA, dưới ngưỡng chạm 44px)`
        : `${c.minH}px (trượt 2.5.8 AA)`;
  const rStr = r.toFixed(2).replace('.', ',');
  console.log(
    `${c.label.padEnd(27)} ${rStr.padStart(7)}:1  ${aa.padEnd(15)}  ${hit}`
  );
}
