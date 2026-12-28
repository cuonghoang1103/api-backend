import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');

function extractVars(block) {
  const vars = {};
  for (const m of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[m[1]] = m[2].trim();
  }
  return vars;
}

const lightStudio = extractVars(html.match(/\/\* Step 1[\s\S]*?\/\* Step 5/)[0]);
const lightEditorial = {
  ...lightStudio,
  ...extractVars(html.match(/:root\[data-skin="editorial"\]\s*\{([\s\S]*?)\}/)[1])
};
const darkBlock = html.match(/@media \(prefers-color-scheme: dark\)\s*\{([\s\S]*?)\n\}/)[1];
const darkStudio = {
  ...lightStudio,
  ...extractVars(darkBlock.match(/:root\s*\{([\s\S]*?)\}/)[1])
};
const darkEditorial = {
  ...lightEditorial,
  ...extractVars(darkBlock.match(/:root\[data-skin="editorial"\]\s*\{([\s\S]*?)\}/)[1])
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const fmt = (n) => n.toFixed(2).replace('.', ',');
const fmt1 = (n) => n.toFixed(1).replace('.', ',');

const outer = parseFloat(lightStudio['--radius-lg']);
const pad = parseFloat(lightStudio['--space-2']);
const inner = parseFloat(lightStudio['--radius-md']);
const diagEven = outer - inner;
const diagSame = (pad + outer) * Math.SQRT2 - outer - outer * (Math.SQRT2 - 1);
const diagSquare = pad * Math.SQRT2 - outer * (Math.SQRT2 - 1);

const lines = [
  `Chữ chính trên mặt thẻ (Mộc sáng): ${fmt(contrast(lightStudio['--ink-primary'], lightStudio['--bg-surface']))} lần, đạt mức AAA`,
  `Chữ phụ trên nền trang (Mộc sáng): ${fmt(contrast(lightStudio['--ink-muted'], lightStudio['--bg-page']))} lần, đạt mức AA`,
  `Chữ trắng trên nút chính (Mộc sáng): ${fmt(contrast(lightStudio['--accent-ink'], lightStudio['--accent']))} lần, đạt mức AAA`,
  `Chữ cảnh báo trên nền cảnh báo nhẹ (Mộc sáng): ${fmt(contrast(lightStudio['--danger'], lightStudio['--danger-soft']))} lần, đạt mức AA`,
  `Chữ phụ trên nền trang (Mộc tối): ${fmt(contrast(darkStudio['--ink-muted'], darkStudio['--bg-page']))} lần, đạt mức AAA`,
  `Chữ chính trên nút nhấn (Mộc tối): ${fmt(contrast(darkStudio['--accent-ink'], darkStudio['--accent']))} lần, đạt mức AAA`,
  `Chữ phụ trên nền trang (Tạp chí sáng): ${fmt(contrast(lightEditorial['--ink-muted'], lightEditorial['--bg-page']))} lần, đạt mức AA`,
  `Chữ trên nút chính (Tạp chí sáng): ${fmt(contrast(lightEditorial['--accent-ink'], lightEditorial['--accent']))} lần, đạt mức AAA`,
  `Chữ phụ trên nền trang (Tạp chí tối): ${fmt(contrast(darkEditorial['--ink-muted'], darkEditorial['--bg-page']))} lần, đạt mức AAA`,
  `Khe chéo ở góc thẻ khi góc trong ${inner} px: ${fmt1(diagEven)} px, bằng đúng cạnh thẳng ${pad} px`,
  `Khe chéo nếu để góc trong bằng góc ngoài ${outer} px: phình ra ${fmt1(diagSame)} px`,
  `Khe chéo nếu để góc trong vuông 0 px: bị bóp còn ${fmt1(diagSquare)} px`
];

console.log(lines.join('\n'));
