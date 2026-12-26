// Tỉ lệ tương phản WCAG 2.1 của chữ thanh menu trên nền pha độ đục
const fmtDec = (n, d) => n.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });

function srgbToLin(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum([r, g, b]) {
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}
function contrast(rgb1, rgb2) {
  const l1 = lum(rgb1), l2 = lum(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function blend(fg, bg, alpha) {
  return fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
}

const lightText = [29, 35, 32];     // #1d2320
const lightBar  = [247, 246, 242];  // #f7f6f2
const darkHero  = [15, 23, 42];     // #0f172a

const darkText  = [233, 236, 234];  // #e9ecea
const darkBar   = [20, 24, 26];     // #14181a
const whiteCard = [255, 255, 255];  // #ffffff

const cases = [
  ['Nền sáng đặc 1,00 trên banner tối',     lightText, lightBar, darkHero, 1.00],
  ['Nền sáng gần đặc 0,94 trên banner tối', lightText, lightBar, darkHero, 0.94],
  ['Nền sáng độ đục 0,55 trên banner tối',  lightText, lightBar, darkHero, 0.55],
  ['Nền tối đặc 1,00 trên thẻ trắng',       darkText,  darkBar,  whiteCard, 1.00],
  ['Nền tối gần đặc 0,94 trên thẻ trắng',   darkText,  darkBar,  whiteCard, 0.94],
  ['Nền tối độ đục 0,55 trên thẻ trắng',    darkText,  darkBar,  whiteCard, 0.55],
];

for (const [label, txt, bar, under, a] of cases) {
  const bg = blend(bar, under, a);
  const ratio = contrast(txt, bg);
  const verdict = ratio >= 4.5 ? 'Đạt chuẩn AA' : 'Chưa đạt AA (dưới 4,5:1)';
  console.log(`${label.padEnd(40)} ${fmtDec(ratio, 2).padStart(5)}:1  ${verdict}`);
}
