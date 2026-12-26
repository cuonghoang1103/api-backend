// Compute exact WCAG 2.x contrast ratios for before/after error text in Stage 3 form (EN).
const toLinear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * toLinear((n >> 16) & 255) + 0.7152 * toLinear((n >> 8) & 255) + 0.0722 * toLinear(n & 255);
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const pairs = [
  { label: 'Before error text', fg: '#d98282', bg: '#ffffff' },
  { label: 'After error text ', fg: '#8c1d18', bg: '#fdf2f2' },
  { label: 'After body text  ', fg: '#1d2320', bg: '#ffffff' },
  { label: 'After primary btn', fg: '#ffffff', bg: '#0f6e56' },
];

for (const p of pairs) {
  const r = ratio(p.fg, p.bg);
  const aa = r >= 4.5 ? 'Meets AA' : 'Below AA (< 4.5:1)';
  console.log(`${p.label}  ${p.fg} on ${p.bg}  ${r.toFixed(2).padStart(5)}:1  ${aa}`);
}
