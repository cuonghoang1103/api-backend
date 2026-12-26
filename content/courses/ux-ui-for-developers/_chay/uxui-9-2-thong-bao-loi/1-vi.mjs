// chay/1-vi.mjs — Tính tỉ lệ tương phản WCAG 2.x cho các cặp màu chữ báo lỗi.
const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (fg, bg) => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const dinhDang = (so) => so.toFixed(2).replace('.', ',');

const pairs = [
  ['Nền sáng chưa đạt (#ef4444 trên #ffffff)', '#ef4444', '#ffffff'],
  ['Nền sáng đạt      (#b42318 trên #ffffff)', '#b42318', '#ffffff'],
  ['Nền hồng nhạt đạt (#a33b1f trên #fbe9e2)', '#a33b1f', '#fbe9e2'],
  ['Nền tối chưa đạt  (#b42318 trên #1c2225)', '#b42318', '#1c2225'],
  ['Nền tối đạt       (#f2a08a trên #1c2225)', '#f2a08a', '#1c2225'],
  ['Nền tối trầm đạt  (#f2a08a trên #40241c)', '#f2a08a', '#40241c'],
];

console.log('Kiểm tra tương phản WCAG 1.4.3 AA (chữ thường cần từ 4,5:1 trở lên):');
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const ketQua = r >= 4.5 ? 'đạt AA' : 'trượt AA';
  console.log(`  ${label}: ${dinhDang(r)}:1 (${ketQua})`);
}
