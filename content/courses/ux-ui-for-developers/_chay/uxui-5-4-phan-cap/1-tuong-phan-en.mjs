// Computes WCAG 2.2 relative luminance and contrast ratios for a 3-tier text hierarchy
// on light (#ffffff) and dark (#1c2225) surfaces. Standard library only.

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const rows = [
  { mode: 'Light', bg: '#ffffff', role: 'Primary text',    fg: '#1d2320' },
  { mode: 'Light', bg: '#ffffff', role: 'Secondary (AA)',  fg: '#59625d' },
  { mode: 'Light', bg: '#ffffff', role: 'Muted (AA edge)', fg: '#6b746f' },
  { mode: 'Light', bg: '#ffffff', role: 'Too faint',       fg: '#9aa39e' },
  { mode: 'Dark ', bg: '#1c2225', role: 'Primary text',    fg: '#e9ecea' },
  { mode: 'Dark ', bg: '#1c2225', role: 'Secondary (AA)',  fg: '#a5afa9' },
  { mode: 'Dark ', bg: '#1c2225', role: 'Too faint',       fg: '#606b6f' },
];

for (const r of rows) {
  const ratio = contrast(r.fg, r.bg);
  const status = ratio >= 7 ? 'AAA and AA' : ratio >= 4.5 ? 'meets AA' : 'below AA';
  console.log(
    `${r.mode} | ${r.role.padEnd(15)} | ${r.fg} on ${r.bg} | ${ratio.toFixed(2).padStart(5)}:1 | ${status}`
  );
}
