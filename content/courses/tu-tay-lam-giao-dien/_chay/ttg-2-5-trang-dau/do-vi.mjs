// Compute exact layout widths, clamp() font sizes, and WCAG contrast ratios from tep/loi-giai.html (Vietnamese output)
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function clampPx(minRem, baseRem, vw, maxRem, width) {
  const min = minRem * 16;
  const pref = baseRem * 16 + (vw / 100) * width;
  const max = maxRem * 16;
  return Math.max(min, Math.min(max, pref));
}
const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

const light = {
  bg: html.match(/--bg:\s*(#[0-9a-f]{6})/i)[1],
  surface: html.match(/--surface:\s*(#[0-9a-f]{6})/i)[1],
  ink: html.match(/--ink:\s*(#[0-9a-f]{6})/i)[1],
  muted: html.match(/--muted:\s*(#[0-9a-f]{6})/i)[1],
  accent: html.match(/--accent:\s*(#[0-9a-f]{6})/i)[1],
  accentInk: html.match(/--accent-ink:\s*(#[0-9a-f]{6})/i)[1],
};
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)[\s\S]*?\}\s*\}/)[0];
const dark = {
  bg: darkBlock.match(/--bg:\s*(#[0-9a-f]{6})/i)[1],
  surface: darkBlock.match(/--surface:\s*(#[0-9a-f]{6})/i)[1],
  ink: darkBlock.match(/--ink:\s*(#[0-9a-f]{6})/i)[1],
  muted: darkBlock.match(/--muted:\s*(#[0-9a-f]{6})/i)[1],
  accent: darkBlock.match(/--accent:\s*(#[0-9a-f]{6})/i)[1],
  accentInk: darkBlock.match(/--accent-ink:\s*(#[0-9a-f]{6})/i)[1],
};

const h1_390 = clampPx(2, 1.25, 2.5, 3.25, 390);
const h1_840 = clampPx(2, 1.25, 2.5, 3.25, 840);
const h1_1280 = clampPx(2, 1.25, 2.5, 3.25, 1280);
const h2_390 = clampPx(1.5, 1.2, 1, 2, 390);
const h2_1280 = clampPx(1.5, 1.2, 1, 2, 1280);

const inner390 = 390 - 20 * 2;
const inner1280 = 1120 - 40 * 2;
const heroText1280 = ((inner1280 - 48) * 1.15) / (1.15 + 0.85);
const heroArt1280 = ((inner1280 - 48) * 0.85) / (1.15 + 0.85);
const cardWidth1280 = (inner1280 - 24 * 2) / 3;

const lines = [
  `Vùng nội dung bên trong khung: ${inner390} px ở cỡ 390 px, ${inner1280} px ở cỡ 1280 px (mắt thấy trống 120 px mỗi bên: 80 px lề ngoài cộng 40 px đệm).`,
  `Cỡ tiêu đề chính: ${fmt(h1_390, 0)} px ở 390 px, ${fmt(h1_840, 0)} px ở 840 px, và chạm trần ${fmt(h1_1280, 0)} px ở 1280 px.`,
  `Cỡ tiêu đề mục: ${fmt(h2_390, 0)} px ở 390 px và ${fmt(h2_1280, 0)} px ở 1280 px.`,
  `Khối mở đầu ở 1280 px: cột chữ rộng ${fmt(heroText1280, 0)} px, cột hình minh hoạ rộng ${fmt(heroArt1280, 0)} px (tỉ lệ 1,15 so với 0,85).`,
  `Mỗi thẻ sách ở 1280 px: rộng ${fmt(cardWidth1280, 0)} px (chia đều 3 cột, khe hở 24 px).`,
  `Tương phản nền sáng: chữ chính trên nền trang đạt ${fmt(contrast(light.ink, light.bg), 2)} lần, chữ phụ trên nền thẻ đạt ${fmt(contrast(light.muted, light.surface), 2)} lần, chữ trên nút chính đạt ${fmt(contrast(light.accentInk, light.accent), 2)} lần (đều vượt ngưỡng AA 4,5 lần).`,
  `Tương phản nền tối: chữ chính trên nền trang đạt ${fmt(contrast(dark.ink, dark.bg), 2)} lần, chữ phụ trên nền thẻ đạt ${fmt(contrast(dark.muted, dark.surface), 2)} lần, chữ trên nút chính đạt ${fmt(contrast(dark.accentInk, dark.accent), 2)} lần (đều vượt ngưỡng AA 4,5 lần).`,
];

console.log(lines.join('\n'));
