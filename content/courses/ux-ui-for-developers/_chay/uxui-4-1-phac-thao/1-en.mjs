// Computes exact WCAG 2.1/2.2 relative luminance and contrast ratios
// for a 5-stop pure-gray wireframe palette vs common low-contrast mistakes.

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function linearize(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const checks = [
  { role: 'Primary text and main button (#1a1a1a on #ffffff)', fg: '#1a1a1a', bg: '#ffffff', min: 4.5, rule: 'WCAG 1.4.3 AA text' },
  { role: 'Primary text on surface (#1a1a1a on #f2f2f2)', fg: '#1a1a1a', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA text' },
  { role: 'Secondary text (#595959 on #ffffff)', fg: '#595959', bg: '#ffffff', min: 4.5, rule: 'WCAG 1.4.3 AA text' },
  { role: 'Secondary text on surface (#595959 on #f2f2f2)', fg: '#595959', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA text' },
  { role: 'Input border (#767676 on #ffffff)', fg: '#767676', bg: '#ffffff', min: 3.0, rule: 'WCAG 1.4.11 AA UI' },
  { role: 'Faint helper text (#9a9a9a on #f2f2f2)', fg: '#9a9a9a', bg: '#f2f2f2', min: 4.5, rule: 'WCAG 1.4.3 AA text' },
  { role: 'Faint input border (#cccccc on #ffffff)', fg: '#cccccc', bg: '#ffffff', min: 3.0, rule: 'WCAG 1.4.11 AA UI' },
];

for (const c of checks) {
  const r = contrast(c.fg, c.bg);
  const status = (r >= c.min ? 'Meets' : 'Below').padEnd(5);
  console.log(`${status}  ${r.toFixed(2).padStart(5)}:1  (min ${c.min.toFixed(1)}:1, ${c.rule})  ${c.role}`);
}
