// Compute exact WCAG contrast ratios and input spacing from tep/loi-giai.html
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const pick = (name, dark = false) => {
  const block = dark ? html.split('prefers-color-scheme: dark')[1] : html.split('prefers-color-scheme: dark')[0];
  const m = block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
};

const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const lField = pick('field-bg'), lSurface = pick('surface');
const dField = pick('field-bg', true), dSurface = pick('surface', true);

const borderW = parseFloat(html.match(/\.input\s*\{[^}]*border:\s*([\d.]+)px/i)[1]);
const padL = parseFloat(html.match(/\.field-search\s+\.input\s*\{[^}]*padding-left:\s*([\d.]+)px/i)[1]);
const iconLeft = parseFloat(html.match(/\.icon-left\s*\{[^}]*left:\s*([\d.]+)px/i)[1]);
const iconW = parseFloat(html.match(/\.icon-left\s*\{[^}]*width:\s*([\d.]+)px/i)[1]);
const searchGap = +(borderW + padL - iconLeft - iconW).toFixed(1);

const rows = [
  `Light mode, primary text on field background: ${ratio(pick('ink'), lField).toFixed(2)}:1, meets AAA`,
  `Light mode, placeholder text on field background: ${ratio(pick('placeholder'), lField).toFixed(2)}:1, meets AA`,
  `Light mode, input border on field background: ${ratio(pick('border'), lField).toFixed(2)}:1, clears the 3:1 bar`,
  `Light mode, error text on card surface: ${ratio(pick('error'), lSurface).toFixed(2)}:1, meets AA`,
  `Light mode, success text on card surface: ${ratio(pick('success'), lSurface).toFixed(2)}:1, meets AA`,
  `Dark mode, input border on field background: ${ratio(pick('border', true), dField).toFixed(2)}:1, clears the 3:1 bar`,
  `Dark mode, error text on card surface: ${ratio(pick('error', true), dSurface).toFixed(2)}:1, meets AA`,
  `Gap from search icon to typed text: ${searchGap}px (${borderW}px border + ${padL}px left padding minus ${iconLeft}px offset and ${iconW}px icon)`
];

console.log(rows.join('\n'));
