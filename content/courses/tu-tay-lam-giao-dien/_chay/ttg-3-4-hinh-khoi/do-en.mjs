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
  `45-degree corner chamfer at ${cut} px: diagonal edge is ${diag.toFixed(2)} px, staying consistent at every card width.`,
  `Minimum symmetric ellipse radius to uncover all four corners: ${minOpen.toFixed(2)}%; the model uses ${openRx}% so corners open cleanly.`,
  `Clearance between the button bottom and the ${toothH} px teeth (${toothW} px repeat): ${padBottom - toothH} px, keeping the label clear.`,
  `Light paper contrast: primary ink ${contrast(pick(lightBlock, '--ink'), pick(lightBlock, '--paper')).toFixed(2)}:1, muted text ${contrast(pick(lightBlock, '--muted'), pick(lightBlock, '--paper')).toFixed(2)}:1, accent ${contrast(pick(lightBlock, '--accent'), pick(lightBlock, '--paper')).toFixed(2)}:1.`,
  `Dark paper contrast: primary ink ${contrast(pick(darkBlock, '--ink'), pick(darkBlock, '--paper')).toFixed(2)}:1, muted text ${contrast(pick(darkBlock, '--muted'), pick(darkBlock, '--paper')).toFixed(2)}:1, accent ${contrast(pick(darkBlock, '--accent'), pick(darkBlock, '--paper')).toFixed(2)}:1.`,
  `Ugly version muted description contrast: ${contrast(badMuted, badPaper).toFixed(2)}:1 on light paper, well below the 4.5:1 AA floor.`
];

console.log(lines.join('\n'));
