import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const num = (txt, re) => Number((txt.match(re) ?? [])[1]);

const durPlay = num(lg, /\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durCalm = num(lg, /\.mood-calm\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durCrisp = num(lg, /\.mood-crisp\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durQuiet = num(lg, /\.btn-quiet\s*\{[^}]*--dur:\s*(\d+)ms/);
const durBadCrisp = num(xau, /\.mood-crisp\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);

const lagPlay = num(lg, /\.btn-icon\s*\{[^}]*--lag:\s*(\d+)ms/);
const lagBad = num(xau, /\.btn-icon\s*\{[^}]*--lag:\s*(\d+)ms/);

const [, sx, sy] = lg.match(/24%\s*\{[^}]*scale\(([\d.]+),\s*([\d.]+)\)/) ?? [];
const [, bx, by] = xau.match(/24%\s*\{[^}]*scale\(([\d.]+),\s*([\d.]+)\)/) ?? [];
const areaGood = Number(sx) * Number(sy);
const areaBad = Number(bx) * Number(by);

const lines = [
  `Button area at peak squash in the model: ${areaGood.toFixed(2)}x original area (${((1 - areaGood) * 100).toFixed(1)}% smaller), nearly preserving visual volume.`,
  `Button area at peak press in the ugly version: ${areaBad.toFixed(2)}x original area (${((1 - areaBad) * 100).toFixed(1)}% smaller), making the button look like it shrinks away.`,
  `Icon follow-through delay: ${lagPlay} ms, or ${((lagPlay / durPlay) * 100).toFixed(1)}% of the ${durPlay} ms playful beat; the ugly version waits ${lagBad} ms (${((lagBad / durPlay) * 100).toFixed(1)}%).`,
  `Duration across the four button roles: utility ${durQuiet} ms, crisp ${durCrisp} ms, calm ${durCalm} ms, playful ${durPlay} ms.`,
  `The warehouse confirm button in the ugly version drags for ${durBadCrisp} ms, ${(durBadCrisp / durCrisp).toFixed(0)}x slower than the crisp version.`,
];

console.log(lines.join('\n'));
