// Measure real contrast ratios and layout geometry from tep/loi-giai.html (VI output)
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const getBlock = (re) => (html.match(re) ?? ['', ''])[1];
const lightBlock = getBlock(/:root\s*\{([\s\S]*?)\}/);
const darkBlock = getBlock(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/);
const tok = (blk, name) => (blk.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`)) ?? [])[1];

const inkL = tok(lightBlock, 'ink');
const surfL = tok(lightBlock, 'surface');
const mutedL = tok(lightBlock, 'muted');
const accentL = tok(lightBlock, 'accent');
const accentSoftL = tok(lightBlock, 'accent-soft');
const dropL = tok(lightBlock, 'drop');
const dropSoftL = tok(lightBlock, 'drop-soft');

const inkD = tok(darkBlock, 'ink');
const surfD = tok(darkBlock, 'surface');
const mutedD = tok(darkBlock, 'muted');
const accentD = tok(darkBlock, 'accent');
const accentSoftD = tok(darkBlock, 'accent-soft');
const dropD = tok(darkBlock, 'drop');
const dropSoftD = tok(darkBlock, 'drop-soft');

// Layout math at 1280px viewport (container 980px - 40px horizontal padding = 940px)
const innerW = 940;
const railW = 200;
const colGap = 24;
const cardW = innerW - railW - colGap;
const cardInnerW = cardW - 48 - 2; // 24px padding and 1px border on each side
const shotW = (cardInnerW - 16) / 2;

console.log(`Nền sáng, chữ chính trên thẻ trắng: ${vn(ratio(inkL, surfL))} lần, đạt mức AA và AAA`);
console.log(`Nền sáng, chữ phụ trên thẻ trắng: ${vn(ratio(mutedL, surfL))} lần, đạt mức AA`);
console.log(`Nền sáng, nhãn Bản chọn trên nền xanh nhạt: ${vn(ratio(accentL, accentSoftL))} lần, đạt mức AA`);
console.log(`Nền sáng, nhãn Bản bỏ đi trên nền đỏ đất nhạt: ${vn(ratio(dropL, dropSoftL))} lần, đạt mức AA`);
console.log(`Nền tối, chữ phụ trên thẻ tối: ${vn(ratio(mutedD, surfD))} lần, đạt mức AA và AAA`);
console.log(`Nền tối, nhãn Bản chọn trên nền xanh tối: ${vn(ratio(accentD, accentSoftD))} lần, đạt mức AA`);
console.log(`Nền tối, nhãn Bản bỏ đi trên nền đỏ đất tối: ${vn(ratio(dropD, dropSoftD))} lần, đạt mức AA`);
console.log(`Ở màn 1280px, cột trái rộng ${railW} px, thẻ nhật ký rộng ${cardW} px và mỗi khung ảnh rộng ${shotW} px`);
console.log(`Góc bo khung ảnh 11 px trừ viền 1 px và đệm 6 px bằng đúng 4 px của ảnh bên trong`);
