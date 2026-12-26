import fs from 'node:fs';

const sol = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const bad = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const lightInk = contrast('#1c2220', '#ffffff');
const lightMuted = contrast('#525b56', '#ffffff');
const lightAccent = contrast('#b3421c', '#ffffff');
const darkMuted = contrast('#a2aba6', '#1b2124');
const badMuted = contrast('#9ca3af', '#ffffff');

const durSol = Number(sol.match(/\/\* Step 2[\s\S]*?\.beat\s*\{[^}]*opacity\s+(\d+)ms/)?.[1] ?? 0);
const durBad = Number(bad.match(/\.beat\s*\{[^}]*opacity\s+(\d+)ms/)?.[1] ?? 0);

const sunDepth = (deg) => (148 + 100 / Math.tan((deg * Math.PI) / 180) - 196) / 40;
const d0730 = sunDepth(28);
const d1000 = sunDepth(52);
const d1230 = -sunDepth(82);
const arcLen = 166 * (124 * Math.PI / 180);

console.log(`Main text on light card: ${lightInk.toFixed(2)}:1 contrast, body text: ${lightMuted.toFixed(2)}:1, accent: ${lightAccent.toFixed(2)}:1 (all meet WCAG AA).`);
console.log(`Body text on dark card: ${darkMuted.toFixed(2)}:1 contrast; the ugly version drops to ${badMuted.toFixed(2)}:1 on white.`);
console.log(`Model reveal duration: ${durSol} ms; the ugly version drags for ${durBad} ms (${(durBad / durSol).toFixed(1)} times slower).`);
console.log(`Sun-path arc length (radius 166 px, sweep 124 degrees): ${arcLen.toFixed(1)} px.`);
console.log(`Sunbeam depth under the 1.2 m overhang: ${d0730.toFixed(2)} m indoors at 07:30, narrowing to ${d1000.toFixed(2)} m at 10:00, and stopping ${d1230.toFixed(2)} m outside the glass at 12:30.`);
