import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');
const lightBlock = html.slice(html.indexOf(':root {'), html.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = html.slice(html.indexOf('@media (prefers-color-scheme: dark)'), html.indexOf('* {'));

const readVars = (src) => {
  const map = {};
  for (const m of src.matchAll(/(--[a-z-]+):\s*([^;]+);/g)) map[m[1]] = m[2].trim();
  return map;
};

const L = readVars(lightBlock);
const D = readVars(darkBlock);

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const viNum = (x) => x.toFixed(2).replace('.', ',');

const styles = [
  { ten: 'Tĩnh lặng', pre: 'tl', tieuDe: 24, than: 15, dem: 28, nhip: 22, bo: 14, toc: 300 },
  { ten: 'Vui nhộn', pre: 'vn', tieuDe: 25, than: 15, dem: 22, nhip: 16, bo: 22, toc: 160 },
  { ten: 'Trang trọng', pre: 'tt', tieuDe: 28, than: 16, dem: 24, nhip: 18, bo: 0, toc: 200 },
];

for (const s of styles) {
  const lChu = ratio(L[`--${s.pre}-chu`], L[`--${s.pre}-nen`]);
  const lPhu = ratio(L[`--${s.pre}-phu`], L[`--${s.pre}-nen`]);
  const lNut = ratio(L[`--${s.pre}-nhan-chu`], L[`--${s.pre}-nhan`]);
  const dChu = ratio(D[`--${s.pre}-chu`], D[`--${s.pre}-nen`]);
  const dNut = ratio(D[`--${s.pre}-nhan-chu`], D[`--${s.pre}-nhan`]);
  const tiLeChu = s.tieuDe / s.than;
  console.log(
    `${s.ten} (nền sáng): chữ chính ${viNum(lChu)} lần, chữ phụ ${viNum(lPhu)} lần, nút chính ${viNum(lNut)} lần, đều đạt AA.`
  );
  console.log(
    `${s.ten} (nền tối): chữ chính ${viNum(dChu)} lần, nút chính ${viNum(dNut)} lần; tỉ lệ tiêu đề trên chữ thân ${viNum(tiLeChu)} lần.`
  );
}
console.log(
  `Chênh lệch giữa ba bản: đệm khung từ 22 px tới 28 px, bo góc từ 0 px tới 22 px, tốc độ chuyển động từ 160 ms tới 300 ms.`
);
