// Computes exact WCAG 2.1/2.2 relative luminance and contrast ratios
// for broken ad-hoc buttons vs systematic component variants.

function toLinear(channel255) {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

const checks = [
  { group: 'Before', name: 'ad-hoc primary',         fg: '#ffffff', bg: '#74b9a0', min: 4.5, h: 30 },
  { group: 'Before', name: 'ad-hoc danger',          fg: '#ffffff', bg: '#ef6c57', min: 4.5, h: 32 },
  { group: 'Before', name: 'ad-hoc secondary',       fg: '#8a918d', bg: '#f7f6f2', min: 4.5, h: 28 },
  { group: 'After',  name: 'primary / default',      fg: '#ffffff', bg: '#0f6e56', min: 4.5, h: 44 },
  { group: 'After',  name: 'primary / hover+load',   fg: '#ffffff', bg: '#0b5845', min: 4.5, h: 44 },
  { group: 'After',  name: 'primary / active',       fg: '#ffffff', bg: '#084234', min: 4.5, h: 44 },
  { group: 'After',  name: 'secondary / default',    fg: '#1d2320', bg: '#ffffff', min: 4.5, h: 44 },
  { group: 'After',  name: 'secondary / hover+load', fg: '#1d2320', bg: '#eeede6', min: 4.5, h: 44 },
  { group: 'After',  name: 'secondary / active',     fg: '#1d2320', bg: '#e2e1d8', min: 4.5, h: 44 },
  { group: 'After',  name: 'secondary / border',     fg: '#6d7570', bg: '#ffffff', min: 3.0, h: 44 },
  { group: 'After',  name: 'danger / default',       fg: '#ffffff', bg: '#a33b1f', min: 4.5, h: 44 },
  { group: 'After',  name: 'danger / hover+load',    fg: '#ffffff', bg: '#852f18', min: 4.5, h: 44 },
  { group: 'After',  name: 'danger / active',        fg: '#ffffff', bg: '#692412', min: 4.5, h: 44 },
  { group: 'After',  name: 'focus ring / page',      fg: '#0f6e56', bg: '#f7f6f2', min: 3.0, h: 44 },
];

for (const c of checks) {
  const ratio = contrast(c.fg, c.bg);
  const contrastStatus = ratio >= c.min ? 'pass' : 'fail';
  const targetStatus = c.h >= 44 ? 'ok' : 'small';
  const label = `${c.group.padEnd(6)} ${c.name.padEnd(21)}`;
  console.log(`${label} ${ratio.toFixed(2).padStart(5)}:1 (min ${c.min.toFixed(1)}) ${contrastStatus}, ${c.h}px ${targetStatus}`);
}
