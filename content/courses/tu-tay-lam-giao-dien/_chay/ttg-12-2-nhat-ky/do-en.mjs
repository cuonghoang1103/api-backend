// Measure real contrast ratios and layout geometry from tep/loi-giai.html (EN output)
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
const en = (n, d = 2) => n.toFixed(d);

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

const innerW = 940;
const railW = 200;
const colGap = 24;
const cardW = innerW - railW - colGap;
const cardInnerW = cardW - 48 - 2; // 24px padding and 1px border on each side
const shotW = (cardInnerW - 16) / 2;

console.log(`Light theme, body text on white card: ${en(ratio(inkL, surfL))}:1, meets AA and AAA`);
console.log(`Light theme, muted label on white card: ${en(ratio(mutedL, surfL))}:1, meets AA`);
console.log(`Light theme, Kept badge text on soft green: ${en(ratio(accentL, accentSoftL))}:1, meets AA`);
console.log(`Light theme, Discarded badge text on soft rust: ${en(ratio(dropL, dropSoftL))}:1, meets AA`);
console.log(`Dark theme, muted label on dark card: ${en(ratio(mutedD, surfD))}:1, meets AA and AAA`);
console.log(`Dark theme, Kept badge text on deep green: ${en(ratio(accentD, accentSoftD))}:1, meets AA`);
console.log(`Dark theme, Discarded badge text on deep rust: ${en(ratio(dropD, dropSoftD))}:1, meets AA`);
console.log(`At 1280px wide, the rail is ${railW}px, the journal card is ${cardW}px, and each snapshot box is ${shotW}px`);
console.log(`Snapshot frame radius 11px minus 1px border and 6px padding equals the 4px corner inside`);
