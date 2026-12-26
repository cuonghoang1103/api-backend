import fs from 'node:fs';

const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const cr = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const boxesMau = (mau.match(/class="preview"/g) ?? []).length;
const boxesXau = (xau.match(/class="(hero-shell|eyebrow-pill|btn-secondary|stat-box|preview-box|quote-inner|feature-card)"/g) ?? []).length;

console.log(`Main ink on light paper background: ${cr('#1b1916', '#f6f3ec').toFixed(2)}:1, clears AAA`);
console.log(`Muted copy on light paper background: ${cr('#5c564c', '#f6f3ec').toFixed(2)}:1, clears AA`);
console.log(`Primary button text on light terracotta accent: ${cr('#fdfcf9', '#9a3b1c').toFixed(2)}:1, clears AA`);
console.log(`Primary button text on dark terracotta accent: ${cr('#151412', '#e07b55').toFixed(2)}:1, clears AA`);
console.log(`White text on the ugly purple-blue button: ${cr('#ffffff', '#a855f7').toFixed(2)}:1 on the lighter purple stop and ${cr('#ffffff', '#6366f1').toFixed(2)}:1 on the darker indigo stop, both miss AA (needs 4.50:1)`);
console.log(`Four-sided bordered boxes on the page: ${boxesMau} in the model, ${boxesXau} in the ugly version`);
