const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const vn = (x) => x.toFixed(2).replace('.', ',');
for (const [label, fg, bg] of [
  ['Chữ gợi ý (trước)', '#9aa0a6', '#ffffff'], ['Chữ gợi ý (sau)', '#525a62', '#ffffff'],
  ['Chữ báo lỗi (trước)', '#e06c75', '#ffffff'], ['Chữ báo lỗi (sau)', '#b42318', '#ffffff'],
]) {
  const r = cr(fg, bg);
  const status = r >= 4.5 ? 'đạt chuẩn AA 4,5:1' : 'chưa đạt chuẩn AA 4,5:1';
  console.log(`${label.padEnd(20)} ${fg} trên ${bg}  ${vn(r)}:1 (${status})`);
}
for (const [label, px] of [['Ô nhập (trước)', 30], ['Ô nhập (sau)', 44]]) {
  const status = px >= 44 ? 'đạt mức 44px khuyên dùng' : 'đạt sàn 24px của 2.5.8, thấp hơn 44px khuyên dùng';
  console.log(`${label.padEnd(20)} ${px}px (${status})`);
}
