import fs from 'node:fs';
import zlib from 'node:zlib';

const xau = fs.readFileSync('tep/xau.html', 'utf8');
const giai = fs.readFileSync('tep/mau.html', 'utf8');

const boCmt = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const laySvg = (html) => (boCmt(html).match(/<svg[\s\S]*?<\/svg>/g) ?? []).join('\n');
const demShape = (svg) => (svg.match(/<(path|rect|circle|ellipse|use)\b/g) ?? []).length;

const svgXau = laySvg(xau);
const svgGiai = laySvg(giai);
const rawXau = Buffer.byteLength(svgXau, 'utf8');
const rawGiai = Buffer.byteLength(svgGiai, 'utf8');
const gzXau = zlib.gzipSync(svgXau).length;
const gzGiai = zlib.gzipSync(svgGiai).length;

const khungXau = (xau.match(/<g id="stage-frame-group"[\s\S]*?<\/g>/) ?? [''])[0];
const khungGiai = (giai.match(/<path id="stage-frame"[^>]*\/>/) ?? [''])[0];
const rawKhungXau = Buffer.byteLength(khungXau, 'utf8');
const rawKhungGiai = Buffer.byteLength(khungGiai, 'utf8');

const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const contrast = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const viNum = (n, d = 1) => n.toFixed(d).replace('.', ',');
const viInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const giamPct = (a, b) => viNum(((a - b) / a) * 100, 1);

const cShellXau = contrast('#223b34', '#13191b');
const cShellGiai = contrast('#529482', '#13191b');
const cShellSang = contrast('#3e7365', '#efeee7');
const cIcoXau = contrast('#1b2420', '#192022');
const cIcoGiai = contrast('#eaf0ed', '#192022');

console.log([
  `Khung bốn góc trước khi gộp (4 thẻ path, 4 chữ số lẻ): ${viInt(rawKhungXau)} byte`,
  `Khung bốn góc sau khi gọt số lẻ và gộp (1 thẻ path): ${viInt(rawKhungGiai)} byte (giảm ${giamPct(rawKhungXau, rawKhungGiai)}%)`,
  `Toàn bộ SVG trong bản xấu: ${viInt(rawXau)} byte thô, ${viInt(gzXau)} byte sau gzip, ${demShape(svgXau)} thẻ hình`,
  `Toàn bộ SVG trong bản hoàn chỉnh: ${viInt(rawGiai)} byte thô (giảm ${giamPct(rawXau, rawGiai)}%), ${viInt(gzGiai)} byte sau gzip (giảm ${giamPct(gzXau, gzGiai)}%), ${demShape(svgGiai)} thẻ hình`,
  `Vỏ Kibi sáng trên nền sáng: ${viNum(cShellSang, 2)} lần, đạt ngưỡng hình khối 3 lần`,
  `Vỏ Kibi bản xấu trên nền tối: ${viNum(cShellXau, 2)} lần, chìm vào nền`,
  `Vỏ Kibi đã nâng sáng trên nền tối: ${viNum(cShellGiai, 2)} lần, tách rõ khỏi nền`,
  `Biểu tượng màu cứng trên thẻ tối: ${viNum(cIcoXau, 2)} lần, gần như tàng hình`,
  `Biểu tượng dùng currentColor trên thẻ tối: ${viNum(cIcoGiai, 2)} lần, đạt cả mức AAA`,
  `Đối xứng trục giữa 160: hai mắt ở 136 và 184 (cách trục 24), hai tai ở 76 và 230 (mép trong cách trục 70)`,
].join('\n'));
