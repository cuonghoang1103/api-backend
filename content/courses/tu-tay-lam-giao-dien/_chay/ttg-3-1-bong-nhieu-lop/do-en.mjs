import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');

const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const fmt = (n) => n.toFixed(2);

const pickVar = (block, name) => block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)?.[1] ?? '';

const lightInk = pickVar(lightBlock, '--ink');
const lightMuted = pickVar(lightBlock, '--muted');
const lightSurface = pickVar(lightBlock, '--surface');
const lightAccent = pickVar(lightBlock, '--accent');
const lightAccentInk = pickVar(lightBlock, '--accent-ink');

const darkBg = pickVar(darkBlock, '--bg');
const darkSurface = pickVar(darkBlock, '--surface');
const darkHigh = pickVar(darkBlock, '--surface-high');
const darkInk = pickVar(darkBlock, '--ink');
const darkMuted = pickVar(darkBlock, '--muted');
const darkAccent = pickVar(darkBlock, '--accent');
const darkAccentInk = pickVar(darkBlock, '--accent-ink');

const lastShadow = (selector) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = [...html.matchAll(new RegExp(`${escaped}\\s*\\{[^}]*box-shadow:([\\s\\S]*?);`, 'g'))];
  const raw = matches.at(-1)?.[1] ?? '';
  const layers = raw.split(/,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
  const outer = layers.filter((l) => !/^inset\b|^var\(--rim/.test(l));
  const metrics = outer.map((l) => {
    const nums = [...l.matchAll(/(-?\d+)px/g)].map((m) => Number(m[1]));
    const [y = 0, blur = 0, spread = 0] = nums;
    return { y, blur, spread, reach: y + spread + blur / 2 };
  });
  const maxReach = Math.max(...metrics.map((m) => m.reach));
  return { total: layers.length, outerCount: outer.length, maxReach };
};

const low = lastShadow('.book-card');
const mid = lastShadow('.book-card.is-reading');
const high = lastShadow('.quick-note');

console.log(`Light theme contrast: body text on card ${fmt(ratio(lightInk, lightSurface))}:1, muted text ${fmt(ratio(lightMuted, lightSurface))}:1, green button ${fmt(ratio(lightAccentInk, lightAccent))}:1.`);
console.log(`Dark theme contrast: body text on raised card ${fmt(ratio(darkInk, darkHigh))}:1, muted text ${fmt(ratio(darkMuted, darkHigh))}:1, button ${fmt(ratio(darkAccentInk, darkAccent))}:1.`);
console.log(`Dark surface contrast steps: desk to resting card ${fmt(ratio(darkBg, darkSurface))}:1, resting card to raised surface ${fmt(ratio(darkSurface, darkHigh))}:1.`);
console.log(`Vertical outer shadow reach (y + spread + blur/2): resting card ${low.maxReach} px (${low.outerCount} layers), active card ${mid.maxReach} px (${mid.outerCount} layers), floating tray ${high.maxReach} px (${high.outerCount} layers).`);
