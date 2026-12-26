// Compute WCAG 2.2 contrast ratios for four broken and four fixed UI pairs (English).
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toLinear = (c8) => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pairs = [
  ['Broken  muted text  ', '#9ca3af', '#ffffff', 4.5],
  ['Broken  green button', '#ffffff', '#22c55e', 4.5],
  ['Broken  warning text', '#eab308', '#ffffff', 4.5],
  ['Broken  input border', '#cbd5e1', '#ffffff', 3.0],
  ['Fixed   muted text  ', '#4b5563', '#ffffff', 4.5],
  ['Fixed   blue button ', '#ffffff', '#1d4ed8', 4.5],
  ['Fixed   warning text', '#854d0e', '#fef9c3', 4.5],
  ['Fixed   input border', '#767676', '#ffffff', 3.0],
];

for (const [label, fg, bg, min] of pairs) {
  const r = contrast(fg, bg);
  const status = r >= min ? 'passes' : 'fails ';
  console.log(`${label}  ${fg} on ${bg}  ${r.toFixed(2).padStart(5)}:1  ${status} (needs ${min.toFixed(1)}:1+)`);
}
