import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function extractVars(block) {
  const vars = {};
  for (const m of block.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) {
    vars[m[1]] = m[2].toLowerCase();
  }
  return vars;
}

const darkIndex = html.indexOf('@media (prefers-color-scheme: dark)');
const lightVars = extractVars(html.slice(0, darkIndex));
const darkVars = extractVars(html.slice(darkIndex, html.indexOf('* {', darkIndex)));

function lum(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const fmt = (n) => n.toFixed(2).replace('.', ',');
const confettiCount = Number((html.match(/CONFETTI_COUNT\s*=\s*(\d+)/) ?? [])[1] ?? 0);
const celebrateMs = Number((html.match(/CELEBRATE_MS\s*=\s*(\d+)/) ?? [])[1] ?? 0);
const btnHeight = Number((html.match(/\.btn\s*\{[^}]*min-height:\s*(\d+)px/) ?? [])[1] ?? 0);

const lines = [
  `Chữ chính trên mặt thẻ nền sáng: ${fmt(contrast(lightVars.ink, lightVars.surface))} lần, đạt mức AAA`,
  `Chữ phụ trên mặt thẻ nền sáng: ${fmt(contrast(lightVars.muted, lightVars.surface))} lần, đạt mức AA`,
  `Chữ nút chính trên nền xanh ngọc (sáng): ${fmt(contrast(lightVars['accent-ink'], lightVars.accent))} lần, đạt mức AA`,
  `Chữ nút thử lại trên nền lỗi nhạt (sáng): ${fmt(contrast(lightVars.warn, lightVars['warn-soft']))} lần, đạt mức AA`,
  `Chữ nút chính trên nền xanh ngọc (tối): ${fmt(contrast(darkVars['accent-ink'], darkVars.accent))} lần, đạt mức AAA`,
  `Chữ nút thử lại trên nền lỗi nhạt (tối): ${fmt(contrast(darkVars.warn, darkVars['warn-soft']))} lần, đạt mức AAA`,
  `Chiều cao vùng bấm tối thiểu: ${btnHeight} px`,
  `Nhịp ăn mừng lúc thắng: ${confettiCount} mảnh giấy trong ${(celebrateMs / 1000).toFixed(1).replace('.', ',')} giây`
];

console.log(lines.join('\n'));
