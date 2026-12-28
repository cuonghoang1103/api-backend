// Naive two-pass Gaussian blur estimate and WCAG 2.1 header text contrast ratios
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

console.log('Naive two-pass Gaussian estimate (±2 sigma) at 16px blur:');
console.log(`1366x64 bar at DPR 1: ${px1.toLocaleString('en-US')} pixels x ${taps1} taps = ${(reads1 / 1e6).toFixed(1)} million reads per frame (${Math.round(reads1 * 60 / 1e6).toLocaleString('en-US')} million per second at 60 fps).`);
console.log(`1440x64 bar at DPR 2: ${px2.toLocaleString('en-US')} pixels x ${taps2} taps = ${(reads2 / 1e6).toFixed(1)} million reads per frame (${Math.round(reads2 * 60 / 1e6).toLocaleString('en-US')} million per second at 60 fps).`);
console.log(`Near-solid 94% bar without blur (1366x64 DPR 1): ${px1.toLocaleString('en-US')} blends, or ${(px1 / 1e6).toFixed(2)} million reads per frame.`);
console.log('Solid opaque bar: 0 backdrop reads per frame.');

const lightText = [29, 35, 32];
const lightBar = [247, 246, 242];
const darkHero = [15, 23, 42];
const darkText = [233, 236, 234];
const darkBar = [20, 24, 26];
const whiteCard = [255, 255, 255];

const checks = [
  ['Light-mode text on 100% solid bar over dark hero', lightText, lightBar, darkHero, 1.0],
  ['Light-mode text on 94% near-solid bar over dark hero', lightText, lightBar, darkHero, 0.94],
  ['Light-mode text on 80% top-blur bar over dark hero', lightText, lightBar, darkHero, 0.8],
  ['Light-mode text on 55% low-opacity bar over dark hero', lightText, lightBar, darkHero, 0.55],
  ['Dark-mode text on 100% solid bar over white card', darkText, darkBar, whiteCard, 1.0],
  ['Dark-mode text on 96% near-solid bar over white card', darkText, darkBar, whiteCard, 0.96],
  ['Dark-mode text on 94% near-solid bar over white card', darkText, darkBar, whiteCard, 0.94],
  ['Dark-mode text on 92% near-solid bar over white card', darkText, darkBar, whiteCard, 0.92],
  ['Dark-mode text on 64% threshold bar over white card', darkText, darkBar, whiteCard, 0.64],
  ['Dark-mode text on 55% low-opacity bar over white card', darkText, darkBar, whiteCard, 0.55],
];

console.log('');
console.log('Header text contrast ratios (WCAG AA requires 4.50:1 or higher):');
for (const [label, txt, bar, under, a] of checks) {
  const ratio = contrast(txt, blend(bar, under, a));
  const status = ratio >= 4.5 ? 'meets AA' : 'below AA';
  console.log(`${label}: ${ratio.toFixed(2)}:1, ${status}.`);
}
