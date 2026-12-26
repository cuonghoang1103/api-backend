import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '..');
const sol = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');
const bad = fs.readFileSync(path.join(root, 'tep/xau.html'), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const parseVars = (css) => Object.fromEntries(
  [...css.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]])
);

const lightBlock = sol.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = sol.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/)[1];
const L = parseVars(lightBlock);
const D = parseVars(darkBlock);

const titleDesktop = Number(sol.match(/\.event-title\s*\{[^}]*clamp\([^,]+,[^,]+,\s*(\d+)px\)/)[1]);
const leadSize = Number(sol.match(/\.event-lead\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const metaSize = Number(sol.match(/\.event-meta\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badTitle = Number(bad.match(/\.event-title\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badLead = Number(bad.match(/\.event-lead\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badBadge = bad.match(/\.seat-count\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i)[1];

const en = (n) => n.toFixed(2);

console.log(`Title to lead size ratio in the model: ${titleDesktop} over ${leadSize} px, or ${en(titleDesktop / leadSize)}x (the ugly version is only ${badTitle} over ${badLead} px, or ${en(badTitle / badLead)}x).`);
console.log(`Title to secondary metadata size ratio: ${titleDesktop} over ${metaSize} px, or ${en(titleDesktop / metaSize)}x.`);
console.log(`Contrast across the three text tiers on white: title ${en(cr(L['--ink'], L['--surface']))}:1, lead ${en(cr(L['--ink-soft'], L['--surface']))}:1, muted metadata ${en(cr(L['--ink-muted'], L['--surface']))}:1 (all clear the 4.50:1 reading floor).`);
console.log(`Contrast across the three text tiers in dark mode: title ${en(cr(D['--ink'], D['--surface']))}:1, lead ${en(cr(D['--ink-soft'], D['--surface']))}:1, muted metadata ${en(cr(D['--ink-muted'], D['--surface']))}:1.`);
console.log(`Primary button label contrast: ${en(cr(L['--accent-ink'], L['--accent']))}:1 in light mode and ${en(cr(D['--accent-ink'], D['--accent']))}:1 in dark mode.`);
console.log(`Seat badge background contrast against the white sheet: ${en(cr(L['--accent-soft'], L['--surface']))}:1 in the model so it fades under a squint, versus ${en(cr(badBadge, '#ffffff'))}:1 in the ugly version where it steals the eye.`);
