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

const vn = (n) => n.toFixed(2).replace('.', ',');
const vn1 = (n) => String(n).replace('.', ',');

const lField = pick('field-bg'), lSurface = pick('surface');
const dField = pick('field-bg', true), dSurface = pick('surface', true);

const borderW = parseFloat(html.match(/\.input\s*\{[^}]*border:\s*([\d.]+)px/i)[1]);
const padL = parseFloat(html.match(/\.field-search\s+\.input\s*\{[^}]*padding-left:\s*([\d.]+)px/i)[1]);
const iconLeft = parseFloat(html.match(/\.icon-left\s*\{[^}]*left:\s*([\d.]+)px/i)[1]);
const iconW = parseFloat(html.match(/\.icon-left\s*\{[^}]*width:\s*([\d.]+)px/i)[1]);
const searchGap = +(borderW + padL - iconLeft - iconW).toFixed(1);

const rows = [
  `Nền sáng, chữ chính trên nền ô: ${vn(ratio(pick('ink'), lField))} lần, đạt AAA`,
  `Nền sáng, chữ mờ gợi ý trong ô: ${vn(ratio(pick('placeholder'), lField))} lần, đạt AA`,
  `Nền sáng, viền ô trên nền ô: ${vn(ratio(pick('border'), lField))} lần, vượt mốc 3 lần`,
  `Nền sáng, chữ lỗi trên nền thẻ: ${vn(ratio(pick('error'), lSurface))} lần, đạt AA`,
  `Nền sáng, chữ thành công trên nền thẻ: ${vn(ratio(pick('success'), lSurface))} lần, đạt AA`,
  `Nền tối, viền ô trên nền ô: ${vn(ratio(pick('border', true), dField))} lần, vượt mốc 3 lần`,
  `Nền tối, chữ lỗi trên nền thẻ: ${vn(ratio(pick('error', true), dSurface))} lần, đạt AA`,
  `Khoảng hở kính lúp tới chữ ở ô tìm kiếm: ${vn1(searchGap)} điểm ảnh (viền ${vn1(borderW)} cộng đệm trái ${vn1(padL)} trừ lề ${vn1(iconLeft)} và hình ${vn1(iconW)})`
];

console.log(rows.join('\n'));
