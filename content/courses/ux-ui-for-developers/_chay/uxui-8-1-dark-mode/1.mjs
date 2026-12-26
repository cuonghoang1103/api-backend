// chay/1.mjs — Compute exact WCAG 2.1 contrast ratios for dark mode design decisions.
// Run: node chay/1.mjs

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const rows = [
  ['Pure black + pure white',       '#ffffff', '#000000', 'extreme (halation risk)'],
  ['Charcoal canvas + off-white',   '#e6eae8', '#14181a', 'AA+AAA, comfortable'],
  ['Charcoal canvas + muted text',  '#9fa9a4', '#14181a', 'AA+AAA (>= 4.5:1)'],
  ['Light accent on white',         '#0f6e56', '#ffffff', 'AA on light canvas'],
  ['Same accent on dark (unfixed)', '#0f6e56', '#14181a', 'fails AA (< 4.5:1)'],
  ['Lifted accent on dark',         '#5ec4a2', '#14181a', 'AA+AAA on dark'],
  ['White text on lifted accent',   '#ffffff', '#5ec4a2', 'fails AA (< 4.5:1)'],
  ['Dark ink on lifted accent',     '#0e1412', '#5ec4a2', 'AA+AAA on button'],
];

for (const [label, fg, bg, note] of rows) {
  const r = contrast(fg, bg);
  const badge = r >= 4.5 ? 'PASS' : 'FAIL';
  console.log(
    `${label.padEnd(32)} ${fg} on ${bg} -> ${r.toFixed(2).padStart(5)}:1  [${badge}]  ${note}`
  );
}
