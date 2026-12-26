// chay/3-en.mjs — Verify WCAG 2.1/2.2 contrast ratios for Round 1 (broken) vs Round 2 (fixed) CSS
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

const ratio = (fg, bg) => {
  const l1 = lum(fg);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const checks = [
  { label: 'R1 muted CTA button',     fg: '#7a857f', bg: '#e6e8e5', px: 14, minH: 30 },
  { label: 'R2 primary CTA button',   fg: '#ffffff', bg: '#0f6e56', px: 16, minH: 48 },
  { label: 'R1 placeholder-as-label', fg: '#9ca3af', bg: '#ffffff', px: 14, minH: null },
  { label: 'R2 persistent label',     fg: '#1d2320', bg: '#ffffff', px: 14, minH: null },
  { label: 'R2 inline error banner',  fg: '#8f2d14', bg: '#fbe9e2', px: 14, minH: null },
];

console.log('Component                 Contrast  WCAG AA (4.5:1)  Target height');
for (const c of checks) {
  const r = ratio(c.fg, c.bg);
  const aa = r >= 4.5 ? 'Pass' : 'Fail';
  const hit = c.minH == null
    ? 'n/a (not a touch target)'
    : c.minH >= 44
      ? `${c.minH}px (touch comfort met)`
      : c.minH >= 24
        ? `${c.minH}px (passes 2.5.8 AA, below 44px comfort)`
        : `${c.minH}px (fails 2.5.8 AA)`;
  console.log(
    `${c.label.padEnd(25)} ${r.toFixed(2).padStart(5)}:1   ${aa.padEnd(15)}  ${hit}`
  );
}
