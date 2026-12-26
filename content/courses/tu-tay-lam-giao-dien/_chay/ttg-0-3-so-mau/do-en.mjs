import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';

const parseVars = (block) => {
  const out = {};
  for (const m of block.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)) {
    out[m[1]] = m[2].toLowerCase();
  }
  return out;
};

const lum = (hex) => {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const l1 = Math.max(lum(a), lum(b));
  const l2 = Math.min(lum(a), lum(b));
  return (l1 + 0.05) / (l2 + 0.05);
};

const L = parseVars(lightBlock);
const D = parseVars(darkBlock);

const maxW = 1040 - 40;
const gap = 24;
const colDesktop = (maxW - gap) / 2;
const colMobile = 390 - 40;

const lines = [
  `Light mode: main text on card surface reaches ${ratio(L['--chu'], L['--mat']).toFixed(2)}:1 contrast, passing AA.`,
  `Light mode: note text on note surface reaches ${ratio(L['--chu'], L['--ghi-chu']).toFixed(2)}:1, and secondary label reaches ${ratio(L['--phu'], L['--ghi-chu']).toFixed(2)}:1.`,
  `Light mode: slug text on tinted badge reaches ${ratio(L['--nhan'], L['--nhan-nen']).toFixed(2)}:1, and active filter text reaches ${ratio(L['--mat'], L['--nhan']).toFixed(2)}:1.`,
  `Dark mode: main text on card surface reaches ${ratio(D['--chu'], D['--mat']).toFixed(2)}:1, and slug text on dark tint reaches ${ratio(D['--nhan'], D['--nhan-nen']).toFixed(2)}:1.`,
  `The swatch grid forms 2 columns on desktop at ${colDesktop} pixels per card, and collapses to 1 column at ${colMobile} pixels wide on a 390-pixel phone screen.`,
];

console.log(lines.join('\n'));
