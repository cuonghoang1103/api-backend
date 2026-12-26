// Computes WCAG 2.2 relative luminance and contrast ratios for the lesson's before/after screen.
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const [light, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

const checks = [
  ['Before · muted text',       '#9ca3af', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['Before · primary button',   '#ffffff', '#34d399', 4.5, 'WCAG AA 1.4.3'],
  ['Before · share button',     '#ffffff', '#f59e0b', 4.5, 'WCAG AA 1.4.3'],
  ['After  · body text',        '#1d2320', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['After  · muted text',       '#59625d', '#ffffff', 4.5, 'WCAG AA 1.4.3'],
  ['After  · primary button',   '#ffffff', '#0f6e56', 4.5, 'WCAG AA 1.4.3'],
  ['After  · secondary border', '#767e79', '#ffffff', 3.0, 'WCAG AA 1.4.11'],
];

for (const [label, fg, bg, min, rule] of checks) {
  const ratio = contrastRatio(fg, bg);
  const status = ratio >= min ? 'meets' : 'below';
  console.log(
    `${label.padEnd(26)} ${fg} on ${bg}  ${ratio.toFixed(2).padStart(5)}:1  ${status.padEnd(5)} (${rule}, min ${min.toFixed(1)}:1)`
  );
}
