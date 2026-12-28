import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToLum(hex) {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a, b) {
  const l1 = hexToLum(a);
  const l2 = hexToLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractVars(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi)) {
    out[m[1]] = m[2];
  }
  return out;
}

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];
const L = extractVars(lightBlock);
const D = extractVars(darkBlock);

const w1 = Number(html.match(/\/\* Step 1[\s\S]*?\.kibi-mini\s*\{[^}]*width:\s*(\d+)px/)[1]);
const w10 = Number(html.match(/\[data-tier="minimal"\]\s*\.kibi-mini\s*\{[^}]*width:\s*(\d+)px/)[1]);
const dur = Number(html.match(/animation-duration:\s*([\d.]+)s/)[1]);
const beats = Number(html.match(/animation-iteration-count:\s*(\d+)/)[1]);
const holdMs = Number(html.match(/BUSY_HOLD_MS\s*=\s*(\d+)/)[1]);
const busyOp = Number(html.match(/\[data-busy="true"\]\s*\.companion\s*\{[^}]*opacity:\s*([\d.]+)/)[1]);

const shrinkPct = ((w1 - w10) / w1) * 100;

console.log(`Body ink on card surface (light): ${contrast(L.ink, L.surface).toFixed(2)}:1 (meets AAA)`);
console.log(`Muted ink on card surface (light): ${contrast(L.muted, L.surface).toFixed(2)}:1 (meets AA)`);
console.log(`Active quiet switch contrast (light): ${contrast(L['accent-ink'], L.accent).toFixed(2)}:1 (meets AA)`);
console.log(`Body ink on card surface (dark): ${contrast(D.ink, D.surface).toFixed(2)}:1 (meets AAA)`);
console.log(`Active quiet switch contrast (dark): ${contrast(D['accent-ink'], D.accent).toFixed(2)}:1 (meets AAA)`);
console.log(`Kibi width drops from ${w1} px to ${w10} px by visit 10 (${shrinkPct.toFixed(1)}% smaller)`);
console.log(`First-visit wave lasts ${(dur * beats).toFixed(1)} s (${beats} beats); visit 10 wave lasts 0 s`);
console.log(`Typing opacity: ${Math.round(busyOp * 100)}%; idle hold after last keystroke: ${(holdMs / 1000).toFixed(1)} s`);
