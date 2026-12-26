// Calculate WCAG 2.1 contrast ratios (SC 1.4.3 and 1.4.11) for common form colors — English version.
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = hex.slice(1);
  return 0.2126 * lin(parseInt(n.slice(0, 2), 16)) +
    0.7152 * lin(parseInt(n.slice(2, 4), 16)) +
    0.0722 * lin(parseInt(n.slice(4, 6), 16));
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const rows = [
  ['Placeholder #9ca3af on #fff', '#9ca3af', '#ffffff', 4.5, '1.4.3'],
  ['Weak border #d1d5db on #fff', '#d1d5db', '#ffffff', 3.0, '1.4.11'],
  ['Fixed border #767676 on #fff', '#767676', '#ffffff', 3.0, '1.4.11'],
  ['Label #1d2320 on #fff', '#1d2320', '#ffffff', 4.5, '1.4.3'],
  ['Bright red #ef4444 on #fff', '#ef4444', '#ffffff', 4.5, '1.4.3'],
  ['Fixed error #a33b1f on #fff', '#a33b1f', '#ffffff', 4.5, '1.4.3'],
  ['Dark error #f2a08a on #1c2225', '#f2a08a', '#1c2225', 4.5, '1.4.3'],
];

for (const [name, fg, bg, min, sc] of rows) {
  const r = ratio(fg, bg);
  const verdict = r >= min ? 'meets' : 'below';
  console.log(`${name.padEnd(31)} ${r.toFixed(2).padStart(5)}:1  ${verdict} ${min.toFixed(1)} (SC ${sc})`);
}
