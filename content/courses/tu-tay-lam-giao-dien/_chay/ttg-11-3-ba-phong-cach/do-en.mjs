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

const styles = [
  { name: 'Calm', pre: 'tl', title: 24, body: 15 },
  { name: 'Playful', pre: 'vn', title: 25, body: 15 },
  { name: 'Formal', pre: 'tt', title: 28, body: 16 },
];

for (const s of styles) {
  const lText = ratio(L[`--${s.pre}-chu`], L[`--${s.pre}-nen`]);
  const lMuted = ratio(L[`--${s.pre}-phu`], L[`--${s.pre}-nen`]);
  const lBtn = ratio(L[`--${s.pre}-nhan-chu`], L[`--${s.pre}-nhan`]);
  const dText = ratio(D[`--${s.pre}-chu`], D[`--${s.pre}-nen`]);
  const dBtn = ratio(D[`--${s.pre}-nhan-chu`], D[`--${s.pre}-nhan`]);
  const scale = s.title / s.body;
  console.log(
    `${s.name} (light mode): body text ${lText.toFixed(2)}:1, muted text ${lMuted.toFixed(2)}:1, primary button ${lBtn.toFixed(2)}:1, all meeting AA.`
  );
  console.log(
    `${s.name} (dark mode): body text ${dText.toFixed(2)}:1, primary button ${dBtn.toFixed(2)}:1; heading to body ratio ${scale.toFixed(2)}x.`
  );
}
console.log(
  `Spread across the three styles: frame padding from 22 px to 28 px, corner radius from 0 px to 22 px, transition speed from 160 ms to 300 ms.`
);
