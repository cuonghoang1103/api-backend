// chay/2-icon-contrast-size-en.mjs — WCAG 1.4.11 icon contrast & stroke scaling math

function linearize(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  { label: 'Light bg: muted grey', fg: '#9ca3af', bg: '#ffffff' },
  { label: 'Light bg: secondary', fg: '#59625d', bg: '#ffffff' },
  { label: 'Light bg: primary', fg: '#1d2320', bg: '#ffffff' },
  { label: 'Dark bg: dim grey', fg: '#525b60', bg: '#1c2225' },
  { label: 'Dark bg: secondary', fg: '#a5afa9', bg: '#1c2225' },
];

console.log('WCAG 1.4.11 non-text contrast (AA >= 3.0:1)');
for (const p of pairs) {
  const cr = contrast(p.fg, p.bg);
  const status = cr >= 3 ? 'passes AA' : 'fails AA';
  console.log(`${p.label.padEnd(22)} ${p.fg} on ${p.bg}: ${cr.toFixed(2)}:1 (${status})`);
}

console.log('');
console.log('Stroke scaling from a 24x24 icon (base stroke 2.0 px)');
for (const size of [16, 20, 24, 32, 48]) {
  const scaled = (2.0 * size) / 24;
  console.log(`Render ${String(size).padStart(2)} px: rendered stroke ${scaled.toFixed(2)} px`);
}
