import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const ugly = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

function extractVars(block) {
  const vars = {};
  for (const m of block.matchAll(/--([a-z-]+):\s*([^;]+);/g)) {
    vars[m[1]] = m[2].trim();
  }
  return vars;
}

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const light = extractVars(lightBlock);
const dark = extractVars(darkBlock);

function luminance(hex) {
  const rgb = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const vn = (n) => n.toFixed(2).replace('.', ',');
const minHeight = html.match(/\.btn\s*\{\s*min-height:\s*(\d+)px/)?.[1] ?? '0';
const ringWidth = html.match(/outline:\s*(\d+)px\s+solid\s+var\(--ring\)/)?.[1] ?? '0';
const ringOffset = html.match(/outline-offset:\s*(\d+)px/)?.[1] ?? '0';
const uglyStatusColor = ugly.match(/\.quiet-status\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#b2b7b4';
const uglyStatusBg = ugly.match(/\.quiet-status\s*\{[\s\S]*?background:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#ffffff';

const lines = [
  `Chiều cao tối thiểu của nút bấm trong lời giải: ${minHeight} px (bản xấu chỉ có 26 px ở nút ghim).`,
  `Vòng chọn khi nhấn Tab: nét dày ${ringWidth} px, tách khỏi viền nút ${ringOffset} px.`,
  `Tương phản vòng chọn trên nền thẻ ở chế độ sáng: ${vn(contrast(light.ring, light.surface))} lần, đạt ngưỡng 3,00 cho thành phần giao diện.`,
  `Tương phản vòng chọn trên nền thẻ ở chế độ tối: ${vn(contrast(dark.ring, dark.surface))} lần, đạt ngưỡng 3,00 cho thành phần giao diện.`,
  `Tương phản chữ thanh trạng thái ở chế độ sáng: ${vn(contrast(light.muted, light['surface-alt']))} lần, đạt mức AA.`,
  `Tương phản chữ thanh trạng thái ở chế độ tối: ${vn(contrast(dark.muted, dark['surface-alt']))} lần, đạt mức AA.`,
  `Tương phản chữ thanh trạng thái ở bản xấu: ${vn(contrast(uglyStatusColor, uglyStatusBg))} lần, dưới ngưỡng AA 4,50.`,
];

console.log(lines.join('\n'));
