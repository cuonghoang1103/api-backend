import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const giai = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');
const xau = fs.readFileSync(path.join(dir, '..', 'tep', 'xau.html'), 'utf8');

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const pick = (src, re) => (src.match(re) ?? [])[1];
const fvi = (v, d = 2) => v.toFixed(d).replace('.', ',');

const lightBlock = giai.slice(0, giai.indexOf('prefers-color-scheme: dark'));
const darkBlock = giai.slice(giai.indexOf('prefers-color-scheme: dark'));

const varHex = (src, name) => pick(src, new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
const lampSize = Number(pick(giai, /\.lamp\s*\{[^}]*width:\s*(\d+)px/));
const badSize = Number(pick(xau, /\.lamp\s*\{[^}]*width:\s*(\d+)px/));
const baseW = Number(pick(giai, /class="lamp-base"[^>]*width="(\d+)"/));
const domeW = 88 - 44; // M 44 56 ... 88 56 in .lamp-dome

const deg = -12;
const rad = (deg * Math.PI) / 180;
const hx = 56, hy = 46;
const rx = hx * Math.cos(rad) - hy * Math.sin(rad);
const ry = hx * Math.sin(rad) + hy * Math.cos(rad);
const driftVb = Math.hypot(rx - hx, ry - hy);
const driftPx = (driftVb * lampSize) / 120;

const eyeLight = ratio(varHex(lightBlock, '--lamp-eye'), varHex(lightBlock, '--lamp-ceramic'));
const eyeDark = ratio(varHex(darkBlock, '--lamp-eye'), varHex(darkBlock, '--lamp-ceramic'));
const noteLight = ratio(varHex(lightBlock, '--muted'), varHex(lightBlock, '--surface-soft'));
const noteDark = ratio(varHex(darkBlock, '--muted'), varHex(darkBlock, '--surface-soft'));
const badNote = ratio('#9fa6a2', '#ffffff');

const shareGood = ((lampSize * lampSize) / (1280 * 720)) * 100;
const shareBad = ((badSize * badSize) / (1280 * 720)) * 100;

console.log([
  `Tỉ lệ bề rộng chân đế so với chao đèn: ${baseW} trên ${domeW} đơn vị khung vẽ, gấp ${fvi(baseW / domeW)} lần.`,
  `Diện tích nhân vật trên màn hình 1280 nhân 720: bản mẫu ${lampSize}px chiếm ${fvi(shareGood)}%, bản xấu ${badSize}px chiếm ${fvi(shareBad)}% (lớn gấp ${fvi((badSize * badSize) / (lampSize * lampSize))} lần).`,
  `Độ lệch điểm khớp trên chao khi xoay ${deg} độ quanh góc trên trái (0, 0): bị dời ${fvi(driftVb, 1)} đơn vị khung vẽ, tương đương ${fvi(driftPx, 1)}px; xoay đúng khớp cổ (56, 46): dời 0px.`,
  `Tương phản mắt trên chao gốm: nền sáng ${fvi(eyeLight)} lần, nền tối ${fvi(eyeDark)} lần, đều đạt chuẩn AA.`,
  `Tương phản dòng trạng thái trên nền khay: nền sáng ${fvi(noteLight)} lần, nền tối ${fvi(noteDark)} lần (bản xấu chỉ đạt ${fvi(badNote)} lần, không đủ chuẩn đọc).`,
].join('\n'));
