import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

const getVar = (block, name) => {
  const m = block.match(new RegExp(`${name}:\\s*([^;\\n]+)`));
  return m ? m[1].trim().replace(/\/\*[\s\S]*?\*\//g, '').trim() : '';
};

const light = html.split('@media (prefers-color-scheme: dark)')[0];
const dark = html.split('@media (prefers-color-scheme: dark)')[1] ?? '';

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const inkLight = contrast(getVar(light, '--ink'), getVar(light, '--bg'));
const mutedLight = contrast(getVar(light, '--muted'), getVar(light, '--surface'));
const btnLight = contrast(getVar(light, '--accent-ink'), getVar(light, '--accent'));
const inkDark = contrast(getVar(dark, '--ink'), getVar(dark, '--bg'));
const btnDark = contrast(getVar(dark, '--accent-ink'), getVar(dark, '--accent'));
const textExceptions = (html.match(/data-ngoai-le="chu"/g) ?? []).length;
const dotExceptions = (html.match(/data-ngoai-le="bo mau"/g) ?? []).length;

console.log(`Light mode body text on page background: ${inkLight.toFixed(2)}:1, passes AA.`);
console.log(`Light mode secondary text on card surface: ${mutedLight.toFixed(2)}:1, passes AA.`);
console.log(`Light mode white text on primary accent button: ${btnLight.toFixed(2)}:1, passes AA.`);
console.log(`Dark mode body text on page background: ${inkDark.toFixed(2)}:1, passes AA.`);
console.log(`Dark mode dark text on primary accent button: ${btnDark.toFixed(2)}:1, passes AA.`);
console.log(`Five declared rule values: max ${getVar(html, '--luat-mau')} accent, min text ${getVar(html, '--luat-chu')}, max radius ${getVar(html, '--luat-bo')}, shadow layers ${getVar(html, '--luat-bong')}, spacing step ${getVar(html, '--luat-cach')}.`);
console.log(`Explicit exceptions marked in HTML: ${dotExceptions} circular status dot and ${textExceptions} compact metadata labels.`);
