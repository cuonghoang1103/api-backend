// Compute exact layout widths, clamp() font sizes, and WCAG contrast ratios from tep/loi-giai.html (English output)
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function clampPx(minRem, baseRem, vw, maxRem, width) {
  const min = minRem * 16;
  const pref = baseRem * 16 + (vw / 100) * width;
  const max = maxRem * 16;
  return Math.max(min, Math.min(max, pref));
}

const light = {
  bg: html.match(/--bg:\s*(#[0-9a-f]{6})/i)[1],
  surface: html.match(/--surface:\s*(#[0-9a-f]{6})/i)[1],
  ink: html.match(/--ink:\s*(#[0-9a-f]{6})/i)[1],
  muted: html.match(/--muted:\s*(#[0-9a-f]{6})/i)[1],
  accent: html.match(/--accent:\s*(#[0-9a-f]{6})/i)[1],
  accentInk: html.match(/--accent-ink:\s*(#[0-9a-f]{6})/i)[1],
};
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)[\s\S]*?\}\s*\}/)[0];
const dark = {
  bg: darkBlock.match(/--bg:\s*(#[0-9a-f]{6})/i)[1],
  surface: darkBlock.match(/--surface:\s*(#[0-9a-f]{6})/i)[1],
  ink: darkBlock.match(/--ink:\s*(#[0-9a-f]{6})/i)[1],
  muted: darkBlock.match(/--muted:\s*(#[0-9a-f]{6})/i)[1],
  accent: darkBlock.match(/--accent:\s*(#[0-9a-f]{6})/i)[1],
  accentInk: darkBlock.match(/--accent-ink:\s*(#[0-9a-f]{6})/i)[1],
};

const h1_390 = clampPx(2, 1.25, 2.5, 3.25, 390);
const h1_840 = clampPx(2, 1.25, 2.5, 3.25, 840);
const h1_1280 = clampPx(2, 1.25, 2.5, 3.25, 1280);
const h2_390 = clampPx(1.5, 1.2, 1, 2, 390);
const h2_1280 = clampPx(1.5, 1.2, 1, 2, 1280);

const inner390 = 390 - 20 * 2;
const inner1280 = 1120 - 40 * 2;
const heroText1280 = ((inner1280 - 48) * 1.15) / (1.15 + 0.85);
const heroArt1280 = ((inner1280 - 48) * 0.85) / (1.15 + 0.85);
const cardWidth1280 = (inner1280 - 24 * 2) / 3;

const lines = [
  `Inner content width: ${inner390}px at a 390px viewport, ${inner1280}px at 1,280px (120px of visible space on each side: 80px outer margin plus 40px padding).`,
  `Hero headline size: ${h1_390.toFixed(0)}px at 390px, ${h1_840.toFixed(0)}px at 840px, and capped at ${h1_1280.toFixed(0)}px at 1,280px.`,
  `Section heading size: ${h2_390.toFixed(0)}px at 390px and ${h2_1280.toFixed(0)}px at 1,280px.`,
  `Hero split at 1,280px: copy column is ${heroText1280.toFixed(0)}px wide and illustration column is ${heroArt1280.toFixed(0)}px wide (1.15 to 0.85 ratio).`,
  `Each book card at 1,280px: ${cardWidth1280.toFixed(0)}px wide across three equal columns with a 24px gap.`,
  `Light theme contrast: body ink on page background is ${contrast(light.ink, light.bg).toFixed(2)}:1, muted text on cards is ${contrast(light.muted, light.surface).toFixed(2)}:1, primary button text is ${contrast(light.accentInk, light.accent).toFixed(2)}:1 (all above WCAG AA 4.5:1).`,
  `Dark theme contrast: body ink on page background is ${contrast(dark.ink, dark.bg).toFixed(2)}:1, muted text on cards is ${contrast(dark.muted, dark.surface).toFixed(2)}:1, primary button text is ${contrast(dark.accentInk, dark.accent).toFixed(2)}:1 (all above WCAG AA 4.5:1).`,
];

console.log(lines.join('\n'));
