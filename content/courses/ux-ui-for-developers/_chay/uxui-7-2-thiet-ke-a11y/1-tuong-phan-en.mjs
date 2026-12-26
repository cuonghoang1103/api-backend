// Calculates exact WCAG 2.1/2.2 relative luminance and contrast ratios for real UI color pairs.
function linear(channel) {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = linear((n >> 16) & 255);
  const g = linear((n >> 8) & 255);
  const b = linear(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  { name: 'Placeholder #9ca3af on #ffffff', fg: '#9ca3af', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Muted text  #6b7280 on #ffffff', fg: '#6b7280', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Error text  #ef4444 on #ffffff', fg: '#ef4444', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Error text  #b91c1c on #ffffff', fg: '#b91c1c', bg: '#ffffff', rule: 'text', min: 4.5 },
  { name: 'Input edge  #d1d5db on #ffffff', fg: '#d1d5db', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Input edge  #858b90 on #ffffff', fg: '#858b90', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Focus ring  #1d4ed8 on #ffffff', fg: '#1d4ed8', bg: '#ffffff', rule: 'ui',   min: 3.0 },
  { name: 'Focus ring  #1d4ed8 on #14181a', fg: '#1d4ed8', bg: '#14181a', rule: 'ui',   min: 3.0 },
  { name: 'Focus ring  #60a5fa on #14181a', fg: '#60a5fa', bg: '#14181a', rule: 'ui',   min: 3.0 },
];

for (const p of pairs) {
  const ratio = contrast(p.fg, p.bg);
  const ok = ratio >= p.min;
  const req = p.rule === 'text' ? '1.4.3 AA text (at least 4.5:1)' : '1.4.11 AA UI (at least 3.0:1)';
  console.log(`${p.name} : ${ratio.toFixed(2).padStart(5)}:1 | ${ok ? 'meets' : 'fails'} ${req}`);
}
