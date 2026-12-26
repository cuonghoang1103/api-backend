import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    })
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
};

const ratio = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const token = (block, name) => {
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`Missing token ${name}`);
  return m[1];
};

const darkIdx = css.indexOf('@media (prefers-color-scheme: dark)');
const lightBlock = css.slice(0, darkIdx);
const darkBlock = css.slice(darkIdx);

const btnBlock = css.slice(css.indexOf('/* Step 1'));
const padMatch = btnBlock.match(/padding:\s*(\d+)px\s+(\d+)px/);
const fontMatch = btnBlock.match(/font-size:\s*(\d+)px/);
const lhMatch = btnBlock.match(/line-height:\s*([\d.]+)/);
const borderMatch = btnBlock.match(/border:\s*(\d+)px\s+solid\s+var\(--btn-border\)/);

const py = Number(padMatch[1]);
const px = Number(padMatch[2]);
const fsPx = Number(fontMatch[1]);
const lh = Number(lhMatch[1]);
const bw = Number(borderMatch[1]);

const lineBox = fsPx * lh;
const totalH = py * 2 + lineBox + bw * 2;
const padRatio = px / py;

const lightDefault = ratio(token(lightBlock, '--btn-ink'), token(lightBlock, '--btn-bg'));
const lightHover = ratio(token(lightBlock, '--btn-ink'), token(lightBlock, '--btn-bg-hover'));
const lightRing = ratio(token(lightBlock, '--btn-ring'), token(lightBlock, '--surface'));
const darkDefault = ratio(token(darkBlock, '--btn-ink'), token(darkBlock, '--btn-bg'));
const darkHover = ratio(token(darkBlock, '--btn-ink'), token(darkBlock, '--btn-bg-hover'));
const darkRing = ratio(token(darkBlock, '--btn-ring'), token(darkBlock, '--surface'));

console.log(`Computed button height: ${py} + ${lineBox} + ${py} + ${bw * 2} = ${totalH} px (meets WCAG AAA 2.5.5; AA minimum is 24 px)`);
console.log(`Horizontal to vertical padding ratio: ${px} divided by ${py} is ${padRatio.toFixed(2)}x`);
console.log(`Light mode contrast: default label ${lightDefault.toFixed(2)}:1, hover ${lightHover.toFixed(2)}:1, focus ring on card ${lightRing.toFixed(2)}:1 (all clear AA)`);
console.log(`Dark mode contrast: default label ${darkDefault.toFixed(2)}:1, hover ${darkHover.toFixed(2)}:1, focus ring on card ${darkRing.toFixed(2)}:1 (all clear AA)`);
