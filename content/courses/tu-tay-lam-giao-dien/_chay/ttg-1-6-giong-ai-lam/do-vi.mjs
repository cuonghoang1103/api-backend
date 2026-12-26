import fs from 'node:fs';

const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const cr = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const vi = (n) => n.toFixed(2).replace('.', ',');

const boxesMau = (mau.match(/class="preview"/g) ?? []).length;
const boxesXau = (xau.match(/class="(hero-shell|eyebrow-pill|btn-secondary|stat-box|preview-box|quote-inner|feature-card)"/g) ?? []).length;

console.log(`Chữ chính trên nền giấy sáng: ${vi(cr('#1b1916', '#f6f3ec'))} lần, đạt mức cao nhất`);
console.log(`Chữ phụ trên nền giấy sáng: ${vi(cr('#5c564c', '#f6f3ec'))} lần, đạt mức AA`);
console.log(`Chữ trên nút chính nền đất nung (nền sáng): ${vi(cr('#fdfcf9', '#9a3b1c'))} lần, đạt mức AA`);
console.log(`Chữ trên nút chính nền đất nung (nền tối): ${vi(cr('#151412', '#e07b55'))} lần, đạt mức AA`);
console.log(`Chữ trắng trên dải tím xanh của nút bản xấu: ${vi(cr('#ffffff', '#a855f7'))} lần ở nửa tím nhạt và ${vi(cr('#ffffff', '#6366f1'))} lần ở nửa chàm đậm, cả hai đều không đạt mức AA (cần tối thiểu 4,50 lần)`);
console.log(`Số hộp đóng khung có viền bốn cạnh: bản mẫu có ${boxesMau} hộp, bản xấu có ${boxesXau} hộp`);
