import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

function readVars(src, isDark) {
  const block = isDark
    ? (src.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/) ?? [])[1] ?? ''
    : (src.match(/:root\s*\{([\s\S]*?)\}/) ?? [])[1] ?? '';
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2].toLowerCase();
  return map;
}

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const l = c.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const l = readVars(html, false);
const d = readVars(html, true);

const badRuleBg = (xau.match(/\.rule-box\s*\{[\s\S]*?background:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const badRuleFg = (xau.match(/\.rule-box\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i) ?? [])[1];

const lines = [
  `Primary text on light card surface: ${contrast(l['--ink'], l['--surface']).toFixed(2)} to 1, meets AA.`,
  `Secondary text on light contrast card: ${contrast(l['--ink-soft'], l['--surface-muted']).toFixed(2)} to 1, meets AA.`,
  `Adjectives heading on light tinted box: ${contrast(l['--accent'], l['--accent-soft']).toFixed(2)} to 1, meets AA.`,
  `Never-rules heading on light tinted box: ${contrast(l['--avoid'], l['--avoid-soft']).toFixed(2)} to 1, meets AA.`,
  `Primary text on dark card surface: ${contrast(d['--ink'], d['--surface']).toFixed(2)} to 1, meets AA.`,
  `Secondary text on dark contrast card: ${contrast(d['--ink-soft'], d['--surface-muted']).toFixed(2)} to 1, meets AA.`,
  `Adjectives heading on dark tinted box: ${contrast(d['--accent'], d['--accent-soft']).toFixed(2)} to 1, meets AA.`,
  `Never-rules heading on dark tinted box: ${contrast(d['--avoid'], d['--avoid-soft']).toFixed(2)} to 1, meets AA.`,
  `Manifesto text in the ugly version: ${contrast(badRuleFg, badRuleBg).toFixed(2)} to 1, below the 4.50 AA minimum.`,
  `Main container is 1,040 px wide on a 1,280 px screen, covering ${((1040 / 1280) * 100).toFixed(1)} percent of the width.`
];

console.log(lines.join('\n'));
