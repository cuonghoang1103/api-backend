// Ước lượng lượt đọc điểm ảnh lớp mờ và tính tỉ lệ tương phản WCAG 2.1 của thanh đầu trang
const fmtVi = (n, d) => n.toFixed(d).replace('.', ',');
const fmtSpace = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

function srgbToLin(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum([r, g, b]) {
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function blend(fg, bg, alpha) {
  return fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
}

const px1 = 1366 * 64;
const taps1 = (4 * 16 + 1) * 2;
const reads1 = px1 * taps1;
const px2 = 1440 * 2 * 64 * 2;
const taps2 = (4 * 32 + 1) * 2;
const reads2 = px2 * taps2;

console.log('Ước lượng ngây thơ theo mô hình Gauss tách hai lượt (±2 sigma) với độ mờ 16 px:');
console.log(`Thanh 1366x64 ở mật độ điểm ảnh 1: ${fmtSpace(px1)} điểm ảnh nhân ${taps1} mẫu bằng ${fmtVi(reads1 / 1e6, 1)} triệu lượt đọc mỗi khung (${fmtSpace(reads1 * 60 / 1e6)} triệu mỗi giây ở 60 khung một giây).`);
console.log(`Thanh 1440x64 ở mật độ điểm ảnh 2: ${fmtSpace(px2)} điểm ảnh nhân ${taps2} mẫu bằng ${fmtVi(reads2 / 1e6, 1)} triệu lượt đọc mỗi khung (${fmtSpace(reads2 * 60 / 1e6)} triệu mỗi giây ở 60 khung một giây).`);
console.log(`Thanh gần đặc 94% không mờ (1366x64 mật độ 1): ${fmtSpace(px1)} phép trộn, tương đương ${fmtVi(px1 / 1e6, 2)} triệu lượt đọc mỗi khung.`);
console.log('Thanh nền đặc hoàn toàn: 0 lượt đọc nền sau mỗi khung.');

const lightText = [29, 35, 32];
const lightBar = [247, 246, 242];
const darkHero = [15, 23, 42];
const darkText = [233, 236, 234];
const darkBar = [20, 24, 26];
const whiteCard = [255, 255, 255];

const checks = [
  ['Chữ nền sáng trên thanh đặc 100% qua khối tối', lightText, lightBar, darkHero, 1.0],
  ['Chữ nền sáng trên thanh gần đặc 94% qua khối tối', lightText, lightBar, darkHero, 0.94],
  ['Chữ nền sáng trên thanh đầu trang 80% qua khối tối', lightText, lightBar, darkHero, 0.8],
  ['Chữ nền sáng trên thanh độ đục 55% qua khối tối', lightText, lightBar, darkHero, 0.55],
  ['Chữ nền tối trên thanh đặc 100% qua thẻ trắng', darkText, darkBar, whiteCard, 1.0],
  ['Chữ nền tối trên thanh gần đặc 96% qua thẻ trắng', darkText, darkBar, whiteCard, 0.96],
  ['Chữ nền tối trên thanh gần đặc 94% qua thẻ trắng', darkText, darkBar, whiteCard, 0.94],
  ['Chữ nền tối trên thanh gần đặc 92% qua thẻ trắng', darkText, darkBar, whiteCard, 0.92],
  ['Chữ nền tối trên thanh độ đục 64% qua thẻ trắng', darkText, darkBar, whiteCard, 0.64],
  ['Chữ nền tối trên thanh độ đục 55% qua thẻ trắng', darkText, darkBar, whiteCard, 0.55],
];

console.log('');
console.log('Tỉ lệ tương phản chữ thanh đầu trang (chuẩn AA yêu cầu từ 4,50 lần trở lên):');
for (const [label, txt, bar, under, a] of checks) {
  const ratio = contrast(txt, blend(bar, under, a));
  const status = ratio >= 4.5 ? 'đạt AA' : 'chưa đạt AA';
  console.log(`${label}: ${fmtVi(ratio, 2)} lần, ${status}.`);
}
