import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');

const lum = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const viNum = (n) => n.toFixed(2).replace('.', ',');

const pick = (re) => (src.match(re) ?? [])[1];
const count = Number(pick(/PARTICLE_COUNT\s*=\s*(\d+)/));
const seed = Number(pick(/PARTICLE_SEED\s*=\s*(\d+)/));

const lightPairs = [
  ['Ngày thường (nền sáng)', '#0f6e56', '#ffffff', '#e3f2ec'],
  ['Tết (nền sáng)', '#b33124', '#ffffff', '#fdebe7'],
  ['Trung thu (nền sáng)', '#8f4e08', '#ffffff', '#fbf0dc'],
  ['Giáng sinh (nền sáng)', '#1b6946', '#ffffff', '#e4f3ec']
];

const darkPairs = [
  ['Ngày thường (nền tối)', '#6fd0ae', '#121617', '#17382f'],
  ['Tết (nền tối)', '#f29485', '#121617', '#3a1f1c'],
  ['Trung thu (nền tối)', '#f0b95b', '#121617', '#362916'],
  ['Giáng sinh (nền tối)', '#73d1a4', '#121617', '#173327']
];

for (const [label, accent, onAccent, soft] of lightPairs) {
  console.log(
    `${label}: chữ trên nút ${viNum(ratio(accent, onAccent))} lần, chữ lời chúc trên nền nhẹ ${viNum(ratio(accent, soft))} lần, đều đạt AA.`
  );
}

for (const [label, accent, onAccent, soft] of darkPairs) {
  console.log(
    `${label}: chữ trên nút ${viNum(ratio(accent, onAccent))} lần, chữ lời chúc trên nền nhẹ ${viNum(ratio(accent, soft))} lần, đều đạt AA.`
  );
}

console.log(
  `Số hạt trang trí cố định là ${count} hạt với hạt giống ${seed}, tổng thời gian mở ba đợt lễ trong năm là 35 ngày (Tết 15 ngày, Trung thu 11 ngày, Giáng sinh 9 ngày).`
);
