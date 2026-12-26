// chay/2-en.mjs — Compute exact WCAG 2.1 contrast ratios for Before vs After checkout button CSS.
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  ['Before disabled button (#9ca3af on #e5e7eb)', '#9ca3af', '#e5e7eb', true],
  ['After primary button  (#ffffff on #0f6e56)', '#ffffff', '#0f6e56', false],
  ['After inline error    (#a33b1f on #fbe9e2)', '#a33b1f', '#fbe9e2', false],
];

for (const [label, fg, bg, disabled] of pairs) {
  const r = contrastRatio(fg, bg);
  const status = disabled
    ? 'hard to read (disabled: WCAG 1.4.3 exempt)'
    : r >= 4.5
      ? 'meets AA (4.5:1 min)'
      : 'below AA (4.5:1 min)';
  console.log(`${label}: ${r.toFixed(2)}:1  ${status}`);
}
