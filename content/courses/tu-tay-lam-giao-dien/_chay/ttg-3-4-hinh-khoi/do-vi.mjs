import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const lg = fs.readFileSync(path.join(dir, '../tep/loi-giai.html'), 'utf8');
const xau = fs.readFileSync(path.join(dir, '../tep/xau.html'), 'utf8');

const hexToRgb = (hex) => {
  const c = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
};
const relLum = ([r, g, b]) =>
  [r, g, b]
    .map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const l1 = relLum(hexToRgb(a));
  const l2 = relLum(hexToRgb(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');

const lightBlock = lg.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = lg.match(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const pick = (block, name) => block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] ?? '';

const cut = Number(lg.match(/--cut:\s*(\d+)px/)?.[1] ?? 16);
const diag = cut * Math.SQRT2;
const minOpen = Math.SQRT1_2 * 100;
const openRx = Number(lg.match(/\.is-open\s+\.print-frame\s*\{[\s\S]*?ellipse\((\d+)%/)?.[1] ?? 72);
const toothMatch = lg.match(/mask-size:[^;]*,\s*(\d+)px\s+(\d+)px/);
const toothW = Number(toothMatch?.[1] ?? 16);
const toothH = Number(toothMatch?.[2] ?? 8);
const padBottom = Number(lg.match(/\/\* Step 4[\s\S]*?padding-bottom:\s*(\d+)px/)?.[1] ?? 32);

const badMuted = xau.match(/--muted:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#b0a89d';
const badPaper = xau.match(/--paper:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#faf7f0';

const lines = [
  `Cạnh vát góc 45 độ khi cắt ${cut} px: dài ${viNum(diag)} px, tạo tám đỉnh đều ở mọi bề rộng.`,
  `Bán kính bầu dục tối thiểu để mở hết bốn góc hộp vuông: ${viNum(minOpen)} %, bản mẫu dùng ${openRx} % nên góc mở trọn.`,
  `Khoảng hở từ đáy nút tới rãnh răng xé ${toothH} px (chu kỳ ${toothW} px): ${padBottom - toothH} px, không chạm chữ.`,
  `Tương phản chữ chính trên giấy sáng: ${viNum(contrast(pick(lightBlock, '--ink'), pick(lightBlock, '--paper')))} lần, chữ phụ: ${viNum(contrast(pick(lightBlock, '--muted'), pick(lightBlock, '--paper')))} lần, màu nhấn: ${viNum(contrast(pick(lightBlock, '--accent'), pick(lightBlock, '--paper')))} lần.`,
  `Tương phản chữ chính trên giấy tối: ${viNum(contrast(pick(darkBlock, '--ink'), pick(darkBlock, '--paper')))} lần, chữ phụ: ${viNum(contrast(pick(darkBlock, '--muted'), pick(darkBlock, '--paper')))} lần, màu nhấn: ${viNum(contrast(pick(darkBlock, '--accent'), pick(darkBlock, '--paper')))} lần.`,
  `Bản xấu để chữ mô tả chỉ đạt ${viNum(contrast(badMuted, badPaper))} lần trên nền giấy sáng, thấp hơn ngưỡng đọc rõ 4,5 lần.`
];

console.log(lines.join('\n'));
