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

console.log(`Prop counts in the solution: Tag takes ${pTag}, ActionButton takes ${pBtn}, WorkshopCard takes ${pCard}, FilterBar takes ${pFilter}.`);
console.log(`Prop count in the ugly card: BadCard takes ${pBad} props mixing data and style flags.`);
console.log(`Event listener balance in the solution: ${addLg} added, ${remLg} removed on unmount.`);
console.log(`Event listener balance in the ugly version: ${addXau} added, ${remXau} removed on unmount.`);
console.log(`Diagonal corner gap with an 8 px inner radius (16 px outer, 8 px padding): ${gapConcentric.toFixed(2)} px, matching the side gap.`);
console.log(`Diagonal corner gap with an equal 16 px inner radius: ${gapEqual.toFixed(2)} px, bulging by ${(gapEqual - 8).toFixed(2)} px.`);
console.log(`Light mode contrast: primary text ${cInkLight.toFixed(2)}:1, muted text ${cMutedLight.toFixed(2)}:1, accent on card ${cAccentLight.toFixed(2)}:1, accent tag ${cTagLight.toFixed(2)}:1.`);
console.log(`Dark mode contrast: primary text ${cInkDark.toFixed(2)}:1, accent on card ${cAccentDark.toFixed(2)}:1, button label on accent ${cBtnDark.toFixed(2)}:1.`);
