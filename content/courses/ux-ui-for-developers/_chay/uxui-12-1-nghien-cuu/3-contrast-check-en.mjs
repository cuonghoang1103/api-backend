const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
for (const [label, fg, bg] of [
  ['Before helper', '#9aa0a6', '#ffffff'], ['After helper', '#525a62', '#ffffff'],
  ['Before error', '#e06c75', '#ffffff'], ['After error', '#b42318', '#ffffff'],
]) {
  const r = cr(fg, bg);
  const status = r >= 4.5 ? 'meets AA 4.5:1' : 'below AA 4.5:1';
  console.log(`${label.padEnd(14)} ${fg} on ${bg}  ${r.toFixed(2)}:1 (${status})`);
}
for (const [label, px] of [['Before .field-input', 30], ['After .field-input', 44]]) {
  const status = px >= 44 ? 'meets 44px touch rec.' : 'meets 2.5.8 24px floor, below 44px rec.';
  console.log(`${label.padEnd(20)} ${px}px (${status})`);
}
