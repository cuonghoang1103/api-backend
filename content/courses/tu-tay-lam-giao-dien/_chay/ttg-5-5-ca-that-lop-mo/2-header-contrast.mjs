// WCAG 2.1 contrast ratio of header text over blended translucent backgrounds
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
  ['Light solid 1.00 over dark hero',       lightText, lightBar, darkHero, 1.00],
  ['Light near-solid 0.94 over dark hero',  lightText, lightBar, darkHero, 0.94],
  ['Light translucent 0.55 over dark hero', lightText, lightBar, darkHero, 0.55],
  ['Dark solid 1.00 over white card',       darkText,  darkBar,  whiteCard, 1.00],
  ['Dark near-solid 0.94 over white card',  darkText,  darkBar,  whiteCard, 0.94],
  ['Dark translucent 0.55 over white card', darkText,  darkBar,  whiteCard, 0.55],
];

for (const [label, txt, bar, under, a] of cases) {
  const bg = blend(bar, under, a);
  const ratio = contrast(txt, bg);
  const verdict = ratio >= 4.5 ? 'PASS AA' : 'FAIL AA (< 4.5:1)';
  console.log(`${label.padEnd(40)} ${ratio.toFixed(2).padStart(5)}:1  ${verdict}`);
}
