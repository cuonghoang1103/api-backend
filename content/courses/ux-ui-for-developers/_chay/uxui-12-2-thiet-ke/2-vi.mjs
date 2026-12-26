// chay/2-vi.mjs — Đo tương phản WCAG 2.1/2.2 cho 10 cặp trong tokens.json (khớp script Bước 4)
import fs from 'node:fs';
const { primitive, semantic } = JSON.parse(fs.readFileSync(process.argv[2] ?? 'chay/tokens.json', 'utf8'));
const hex = (v) => primitive?.color?.[v] ?? v;
function luminance(h) {
  const c = h.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
const pairs = [
  ['text-primary', 'bg-surface', 4.5], ['text-muted', 'bg-surface', 4.5],
  ['accent-text', 'accent-bg', 4.5], ['border-input', 'bg-surface', 3.0], ['error-text', 'error-bg', 4.5],
];
let fails = 0;
for (const mode of ['light', 'dark']) {
  for (const [fg, bg, min] of pairs) {
    const r = contrast(hex(semantic[mode][fg]), hex(semantic[mode][bg]));
    if (r < min) fails++;
    console.log(`${mode.padEnd(5)} ${fg}/${bg}`.padEnd(32), `${r.toFixed(2).replace('.', ',')}:1`, r >= min ? 'Đạt' : 'Trượt');
  }
}
console.log(`Số cặp trượt: ${fails}`);
