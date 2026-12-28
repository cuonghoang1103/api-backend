// Compute WCAG 2.1 contrast ratios and frame budget for the model page (English)
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const pairs = [
  ['Primary ink on light card surface', '#18201d', '#ffffff'],
  ['Contact button label on light accent', '#ffffff', '#145c4b'],
  ['Secondary text before fix on light card surface', '#9aa39f', '#ffffff'],
  ['Secondary text after fix on light card surface', '#4b5752', '#ffffff'],
  ['Fixed-status badge before fix in light theme', '#68b89b', '#e6f4ee'],
  ['Fixed-status badge after fix in light theme', '#0e5a46', '#e6f4ee'],
  ['Contact button label on dark accent', '#10211c', '#6fd0ae'],
  ['Secondary text before fix on dark card surface', '#56635e', '#1b2220'],
  ['Secondary text after fix on dark card surface', '#a6b4ae', '#1b2220'],
  ['Fixed-status badge after fix in dark theme', '#86dec0', '#16342a']
];

for (const [label, a, b] of pairs) {
  const r = ratio(a, b);
  const verdict = r >= 4.5 ? 'meets WCAG AA' : 'below WCAG AA';
  console.log(`${label}: ${r.toFixed(2)}:1, ${verdict}`);
}

const budget = 1000 / 60;
const beforeMs = 38.4;
const afterMs = 9.2;
console.log(`Frame budget at 60 Hz: ${budget.toFixed(1)} ms`);
console.log(`Illustrative sample scroll frame before fix: ${beforeMs.toFixed(1)} ms, over budget by ${(beforeMs - budget).toFixed(1)} ms`);
console.log(`Illustrative sample scroll frame after fix: ${afterMs.toFixed(1)} ms, headroom of ${(budget - afterMs).toFixed(1)} ms`);
