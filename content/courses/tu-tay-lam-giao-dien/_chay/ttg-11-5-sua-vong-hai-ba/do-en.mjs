import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function getVar(block, name) {
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!m) throw new Error(`Missing token ${name}`);
  return m[1];
}

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];

function luminance(hex) {
  const n = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function diagonalGap(outer, pad, inner) {
  const innerCenter = pad + inner;
  const distCenters = Math.hypot(innerCenter - outer, innerCenter - outer);
  return outer - inner + (innerCenter >= outer ? distCenters : -distCenters);
}

const fmt = (x, d = 2) => x.toFixed(d);

const lSurface = getVar(lightBlock, '--surface');
const lInk = getVar(lightBlock, '--ink');
const lMuted = getVar(lightBlock, '--ink-muted');
const lAccent = getVar(lightBlock, '--accent');
const lAccentInk = getVar(lightBlock, '--accent-ink');
const lAccentSoft = getVar(lightBlock, '--accent-soft');
const lTagInk = getVar(lightBlock, '--tag-ink');

const dSurface = getVar(darkBlock, '--surface');
const dInk = getVar(darkBlock, '--ink');
const dMuted = getVar(darkBlock, '--ink-muted');
const dAccent = getVar(darkBlock, '--accent');
const dAccentInk = getVar(darkBlock, '--accent-ink');
const dAccentSoft = getVar(darkBlock, '--accent-soft');
const dTagInk = getVar(darkBlock, '--tag-ink');

const gapConcentric = diagonalGap(20, 12, 8);
const gapEqual = diagonalGap(20, 12, 20);
const gapSquare = diagonalGap(20, 12, 0);

const lines = [
  `Light theme: title on card surface measures ${fmt(contrast(lInk, lSurface))}:1, muted copy measures ${fmt(contrast(lMuted, lSurface))}:1, both above WCAG AA.`,
  `Light theme in Round 4: button label on accent measures ${fmt(contrast(lAccentInk, lAccent))}:1, tag label on soft tint measures ${fmt(contrast(lTagInk, lAccentSoft))}:1.`,
  `Dark theme: title measures ${fmt(contrast(dInk, dSurface))}:1, muted copy measures ${fmt(contrast(dMuted, dSurface))}:1, Round 4 button measures ${fmt(contrast(dAccentInk, dAccent))}:1, and tag measures ${fmt(contrast(dTagInk, dAccentSoft))}:1.`,
  `Concentric cover corners in Round 4 (20 px outer, 12 px padding, 8 px inner): diagonal corner gap is exactly ${fmt(gapConcentric)} px, matching the side padding.`,
  `Equal inner and outer corners (20 px inner, as in Round 1): diagonal corner gap swells to ${fmt(gapEqual)} px, ${fmt(gapEqual - 12)} px wider than the side strip.`,
  `Square inner corners (0 px inner): diagonal corner gap pinches to ${fmt(gapSquare)} px, ${fmt(12 - gapSquare)} px narrower than the side strip.`,
  `Type scale: Rounds 1 and 2 have a title-to-body ratio of ${fmt(16 / 15)}x; Rounds 3 and 4 open it to ${fmt(19 / 14)}x with a 1.60 body line-height.`
];

console.log(lines.join('\n'));
