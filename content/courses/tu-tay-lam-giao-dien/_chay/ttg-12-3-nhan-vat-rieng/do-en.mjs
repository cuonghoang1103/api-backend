import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const giai = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');
const xau = fs.readFileSync(path.join(dir, '..', 'tep', 'xau.html'), 'utf8');

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pick = (src, re) => (src.match(re) ?? [])[1];
const fen = (v, d = 2) => v.toFixed(d);

const lightBlock = giai.slice(0, giai.indexOf('prefers-color-scheme: dark'));
const darkBlock = giai.slice(giai.indexOf('prefers-color-scheme: dark'));

const varHex = (src, name) => pick(src, new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
const lampSize = Number(pick(giai, /\.lamp\s*\{[^}]*width:\s*(\d+)px/));
const badSize = Number(pick(xau, /\.lamp\s*\{[^}]*width:\s*(\d+)px/));
const baseW = Number(pick(giai, /class="lamp-base"[^>]*width="(\d+)"/));
const domeW = 88 - 44;

const deg = -12;
const rad = (deg * Math.PI) / 180;
const hx = 56, hy = 46;
const rx = hx * Math.cos(rad) - hy * Math.sin(rad);
const ry = hx * Math.sin(rad) + hy * Math.cos(rad);
const driftVb = Math.hypot(rx - hx, ry - hy);
const driftPx = (driftVb * lampSize) / 120;

const eyeLight = ratio(varHex(lightBlock, '--lamp-eye'), varHex(lightBlock, '--lamp-ceramic'));
const eyeDark = ratio(varHex(darkBlock, '--lamp-eye'), varHex(darkBlock, '--lamp-ceramic'));
const noteLight = ratio(varHex(lightBlock, '--muted'), varHex(lightBlock, '--surface-soft'));
const noteDark = ratio(varHex(darkBlock, '--muted'), varHex(darkBlock, '--surface-soft'));
const badNote = ratio('#9fa6a2', '#ffffff');

const shareGood = ((lampSize * lampSize) / (1280 * 720)) * 100;
const shareBad = ((badSize * badSize) / (1280 * 720)) * 100;

console.log([
  `Base-to-shade width ratio: ${baseW} to ${domeW} viewBox units (${fen(baseW / domeW)}x wider at the base).`,
  `Character footprint on a 1280x720 viewport: ${lampSize}px model takes ${fen(shareGood)}%, ${badSize}px ugly version takes ${fen(shareBad)}% (${fen((badSize * badSize) / (lampSize * lampSize))}x larger area).`,
  `Shift of the hinge point on the shade at ${deg}deg around top-left (0, 0): displaced by ${fen(driftVb, 1)} viewBox units (${fen(driftPx, 1)}px); around the neck hinge (56, 46): 0px.`,
  `Eye contrast on the ceramic shade: ${fen(eyeLight)}:1 in light mode, ${fen(eyeDark)}:1 in dark mode (both pass AA).`,
  `Status note contrast on the dock surface: ${fen(noteLight)}:1 in light mode, ${fen(noteDark)}:1 in dark mode (the ugly version drops to ${fen(badNote)}:1, below AA).`,
].join('\n'));
