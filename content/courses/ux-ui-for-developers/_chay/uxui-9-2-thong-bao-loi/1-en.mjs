// chay/1-en.mjs — Compute WCAG 2.x contrast ratios for error text colour pairs.
const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (fg, bg) => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pairs = [
  ['Light fail  (#ef4444 on #ffffff)', '#ef4444', '#ffffff'],
  ['Light pass  (#b42318 on #ffffff)', '#b42318', '#ffffff'],
  ['Light tint  (#a33b1f on #fbe9e2)', '#a33b1f', '#fbe9e2'],
  ['Dark fail   (#b42318 on #1c2225)', '#b42318', '#1c2225'],
  ['Dark pass   (#f2a08a on #1c2225)', '#f2a08a', '#1c2225'],
  ['Dark tint   (#f2a08a on #40241c)', '#f2a08a', '#40241c'],
];

console.log('WCAG 1.4.3 AA contrast check (normal text needs at least 4.5:1):');
for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const verdict = r >= 4.5 ? 'passes AA' : 'fails AA';
  console.log(`  ${label}: ${r.toFixed(2)}:1 (${verdict})`);
}
