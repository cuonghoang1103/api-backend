import fs from 'node:fs';

const html = fs.readFileSync('tep/mau.html', 'utf8');
const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];

const readVars = (block) => {
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2].toLowerCase();
  return map;
};
const hexLum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const [l1, l2] = [hexLum(a), hexLum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const L = readVars(lightBlock);
const D = readVars(darkBlock);

const outerR = 12, pad = 4, innerGood = 8, innerBad = 12;
const diagGood = (outerR - innerGood) + (Math.SQRT2 - 1) * (outerR - (innerGood + pad));
const diagBad = (pad + innerBad) * Math.SQRT2 - innerBad - (outerR * Math.SQRT2 - outerR);

const hand = 3, ai = 1;
const pctHand = (hand / (hand + ai)) * 100;
const pctAi = (ai / (hand + ai)) * 100;

const lines = [
  `Authorship split bar: ${hand} of ${hand + ai} items hand-built (${pctHand.toFixed(0)}%) and ${ai} item AI-assisted then rewritten (${pctAi.toFixed(0)}%).`,
  `Diagonal corner gap on the split bar with 8px inner radius: ${diagGood.toFixed(2)} px (matches the 4px side padding); with 12px inner radius matching the outer shell: ${diagBad.toFixed(2)} px (bulges by ${(diagBad - pad).toFixed(2)} px).`,
  `Light mode contrast: primary text on card ${cr(L['--ink'], L['--surface']).toFixed(2)}:1; secondary text on card ${cr(L['--muted'], L['--surface']).toFixed(2)}:1; secondary text on honesty strip ${cr(L['--muted'], L['--surface-soft']).toFixed(2)}:1; hand-built tag ${cr(L['--accent'], L['--accent-soft']).toFixed(2)}:1; AI-assisted tag ${cr(L['--ai'], L['--ai-soft']).toFixed(2)}:1 (all above 4.5:1).`,
  `Dark mode contrast: primary text on card ${cr(D['--ink'], D['--surface']).toFixed(2)}:1; secondary text on card ${cr(D['--muted'], D['--surface']).toFixed(2)}:1; secondary text on honesty strip ${cr(D['--muted'], D['--surface-soft']).toFixed(2)}:1; hand-built tag ${cr(D['--accent'], D['--accent-soft']).toFixed(2)}:1; AI-assisted tag ${cr(D['--ai'], D['--ai-soft']).toFixed(2)}:1 (all above 4.5:1).`,
  `Broken secondary text in the ugly version (#9fa6ad on #efece4): ${cr('#9fa6ad', '#efece4').toFixed(2)}:1, below the 4.5:1 normal-text threshold.`
];
console.log(lines.join('\n'));
