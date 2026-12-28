import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');

function countProps(src, fnName) {
  const re = new RegExp(`function\\s+${fnName}\\s*\\(\\s*\\{([^}]*)\\}`);
  const m = src.match(re);
  if (!m) return 0;
  return m[1].split(',').map((s) => s.trim()).filter(Boolean).length;
}

const pTag = countProps(lg, 'Tag');
const pBtn = countProps(lg, 'ActionButton');
const pCard = countProps(lg, 'WorkshopCard');
const pFilter = countProps(lg, 'FilterBar');
const pBad = countProps(xau, 'BadCard');

const addLg = (lg.match(/addEventListener\(/g) ?? []).length;
const remLg = (lg.match(/removeEventListener\(/g) ?? []).length;
const addXau = (xau.match(/addEventListener\(/g) ?? []).length;
const remXau = (xau.match(/removeEventListener\(/g) ?? []).length;

const outerR = 16, pad = 8, innerR = 8;
const diagSame = pad + (Math.SQRT2 - 1) * (outerR - innerR); // inner=outer=16 -> pad + 0? Wait: formula!
// Exact diagonal gap between outer rounded corner (R) and inner rounded corner (r) inset by p:
// Distance from outer corner center to inner corner center along diagonal = sqrt(2)*(R - p - r) when p+r < R,
// Diagonal gap from outer arc to inner arc = sqrt(2)*p + r*(1 - sqrt(2)) + R*(sqrt(2) - 1)?
// Let's compute exact Euclidean distance from outer arc at 45 deg to inner arc at 45 deg!
// Outer corner vertex at (0,0). Outer circle center at (R, R); point on outer arc at 45 deg: (R - R/sqrt(2), R - R/sqrt(2)).
// Inner corner vertex at (p, p). Inner circle center at (p + r, p + r); point on inner arc at 45 deg: (p + r - r/sqrt(2), p + r - r/sqrt(2)).
// Distance along the 45-degree diagonal = sqrt(2) * ((p + r - r/sqrt(2)) - (R - R/sqrt(2)))
//   = sqrt(2)*p + (sqrt(2) - 1)*(r - R)
const diagGap = (R, p, r) => Math.SQRT2 * p + (Math.SQRT2 - 1) * (r - R);
const gapConcentric = diagGap(16, 8, 8);
const gapEqual = diagGap(16, 8, 16);

const cInkLight = contrast('#1a1d1b', '#ffffff');
const cMutedLight = contrast('#555d58', '#ffffff');
const cAccentLight = contrast('#9c3b1d', '#ffffff');
const cTagLight = contrast('#9c3b1d', '#f8e9e3');
const cInkDark = contrast('#eef0ee', '#1b2023');
const cAccentDark = contrast('#e89172', '#1b2023');
const cBtnDark = contrast('#181412', '#e89172');

console.log(`Số thuộc tính ở lời giải: Tag có ${pTag}, ActionButton có ${pBtn}, WorkshopCard có ${pCard}, FilterBar có ${pFilter}.`);
console.log(`Số thuộc tính ở thẻ bản xấu: BadCard có ${pBad} thuộc tính trộn cả dữ liệu lẫn cờ kiểu dáng.`);
console.log(`Cân bằng bộ nghe ở lời giải: gắn ${addLg}, gỡ ${remLg} khi tháo thẻ.`);
console.log(`Cân bằng bộ nghe ở bản xấu: gắn ${addXau}, gỡ ${remXau} khi tháo thẻ.`);
console.log(`Khe chéo ở góc thẻ khi góc trong 8 px (vỏ 16 px, đệm 8 px): ${viNum(gapConcentric)} px, đều đúng bằng cạnh.`);
console.log(`Khe chéo ở góc thẻ khi góc trong bằng vỏ 16 px: ${viNum(gapEqual)} px, phình thêm ${viNum(gapEqual - pad)} px.`);
console.log(`Tương phản nền sáng: chữ chính ${viNum(cInkLight)} lần, chữ phụ ${viNum(cMutedLight)} lần, màu nhấn trên nền thẻ ${viNum(cAccentLight)} lần, nhãn màu nhấn ${viNum(cTagLight)} lần.`);
console.log(`Tương phản nền tối: chữ chính ${viNum(cInkDark)} lần, màu nhấn trên nền thẻ ${viNum(cAccentDark)} lần, chữ trên nút chính ${viNum(cBtnDark)} lần.`);
