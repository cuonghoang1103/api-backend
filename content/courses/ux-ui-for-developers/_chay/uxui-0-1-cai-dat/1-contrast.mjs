// Compute WCAG 2.2 contrast ratios for a "broken dev draft" vs a fixed Tailwind palette.
// Formula from W3C WCAG 2.2 Relative Luminance & Contrast Ratio definitions.

function srgbChannel(hexByte) {
  const c = parseInt(hexByte, 16) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const h = hex.replace('#', '');
  const r = srgbChannel(h.slice(0, 2));
  const g = srgbChannel(h.slice(2, 4));
  const b = srgbChannel(h.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs = [
  { label: 'Before | muted text  (#94a3b8 on #ffffff)', fg: '#94a3b8', bg: '#ffffff', min: 4.5 },
  { label: 'Before | button text (#ffffff on #60a5fa)', fg: '#ffffff', bg: '#60a5fa', min: 4.5 },
  { label: 'Before | input edge  (#cbd5e1 on #ffffff)', fg: '#cbd5e1', bg: '#ffffff', min: 3.0 },
  { label: 'After  | muted text  (#475569 on #ffffff)', fg: '#475569', bg: '#ffffff', min: 4.5 },
  { label: 'After  | button text (#ffffff on #1d4ed8)', fg: '#ffffff', bg: '#1d4ed8', min: 4.5 },
  { label: 'After  | input edge  (#64748b on #ffffff)', fg: '#64748b', bg: '#ffffff', min: 3.0 },
];

for (const p of pairs) {
  const ratio = contrastRatio(p.fg, p.bg);
  const verdict = ratio >= p.min ? 'PASS' : 'FAIL';
  console.log(`${p.label} -> ${ratio.toFixed(2)}:1 (need ${p.min.toFixed(1)}:1) [${verdict}]`);
}
