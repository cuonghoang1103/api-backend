const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const n = parseInt(h.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const med = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const viNum = (v, d) => v.toFixed(d).replace('.', ',');

const pairs = [
  ['Chữ phụ trên nền #ffffff (#9a9e9b sang #525a55)', '#9a9e9b', '#ffffff', '#525a55', '#ffffff'],
  ['Nút chính chữ trắng (#52b788 sang #0f6e56)', '#ffffff', '#52b788', '#ffffff', '#0f6e56'],
  ['Chữ báo lỗi trên nền #ffffff (#f07167 sang #a33b1f)', '#f07167', '#ffffff', '#a33b1f', '#ffffff'],
];
for (const [label, bF, bB, aF, aB] of pairs) {
  const b = cr(bF, bB);
  const a = cr(aF, aB);
  console.log(`${label}: trước ${viNum(b, 2)}:1 (${b >= 4.5 ? 'đạt AA' : 'chưa đạt AA'}), sau ${viNum(a, 2)}:1 (${a >= 4.5 ? 'đạt AA' : 'chưa đạt AA'})`);
}

const bDone = [1, 0, 1, 0, 1];
const aDone = [1, 1, 1, 1, 1];
const bSec = [92, 118, 74, 105, 68];
const aSec = [34, 41, 29, 36, 31];
const bErr = [3, 4, 2, 5, 2];
const aErr = [0, 1, 0, 0, 0];
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const medB = med(bSec.filter((_, i) => bDone[i]));
const medA = med(aSec.filter((_, i) => aDone[i]));
const dropPct = viNum(((medB - medA) / medB) * 100, 1);

console.log(`Tỉ lệ hoàn thành (n = 5): trước ${sum(bDone)}/5, sau ${sum(aDone)}/5`);
console.log(`Trung vị thời gian hoàn thành: trước ${medB} giây (3/5 làm xong), sau ${medA} giây (5/5 làm xong), giảm ${dropPct}%`);
console.log(`Trung vị số lỗi nhập liệu (n = 5): trước ${med(bErr)} lỗi, sau ${med(aErr)} lỗi`);
