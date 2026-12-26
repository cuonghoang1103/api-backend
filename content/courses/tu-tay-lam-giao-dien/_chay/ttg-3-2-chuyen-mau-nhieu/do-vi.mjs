import fs from 'node:fs';

const css = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const pick = (name, block) => {
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  return m ? m[1] : null;
};
const [lightBlock, darkBlock] = css.split('@media (prefers-color-scheme: dark)');

const srgbToLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const linToSrgb = (c) => { c = Math.max(0, Math.min(1, c)); return Math.round((c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255); };
const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbToHex = ([r, g, b]) => '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
const over = (fg, alpha, bg) => [0, 1, 2].map((i) => Math.round(fg[i] * alpha + bg[i] * (1 - alpha)));
const lum = (rgb) => { const [r, g, b] = rgb.map(srgbToLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
const rgbToOklch = ([r, g, b]) => {
  const lr = srgbToLin(r), lg = srgbToLin(g), lb = srgbToLin(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  let H = Math.atan2(B, A) * 180 / Math.PI;
  if (H < 0) H += 360;
  return [L, Math.hypot(A, B), H];
};
const oklchToRgb = ([L, C, H]) => {
  const rad = H * Math.PI / 180;
  const A = C * Math.cos(rad), B = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.2914855480 * B;
  const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
  return [
    linToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
  ];
};
const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

const cA = hexToRgb(pick('--cover-a', lightBlock));
const cB = hexToRgb(pick('--cover-b', lightBlock));
const cInk = hexToRgb(pick('--cover-ink', lightBlock));
const surf = hexToRgb(pick('--surface', lightBlock));
const ink = hexToRgb(pick('--ink', lightBlock));
const inkMuted = hexToRgb(pick('--ink-muted', lightBlock));
const acc = hexToRgb(pick('--accent', lightBlock));
const accInk = hexToRgb(pick('--accent-ink', lightBlock));

const midSrgb = [0, 1, 2].map((i) => Math.round((cA[i] + cB[i]) / 2));
const oA = rgbToOklch(cA), oB = rgbToOklch(cB);
let dh = oB[2] - oA[2]; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
const midOk = oklchToRgb([(oA[0] + oB[0]) / 2, (oA[1] + oB[1]) / 2, (oA[2] + dh / 2 + 360) % 360]);
const cSrgb = rgbToOklch(midSrgb)[1];
const cOk = rgbToOklch(midOk)[1];

const scrim = [12, 24, 28];
const scrimMidAlpha = 0.08 + ((50 - 38) / (70 - 38)) * (0.24 - 0.08);
const scrimBotAlpha = 0.44;
const midWithScrim = over(scrim, scrimMidAlpha, midOk);
const botWithScrim = over(scrim, scrimBotAlpha, cB);

const dA = hexToRgb(pick('--cover-a', darkBlock));
const dB = hexToRgb(pick('--cover-b', darkBlock));
const dMidSrgb = [0, 1, 2].map((i) => Math.round((dA[i] + dB[i]) / 2));
const doA = rgbToOklch(dA), doB = rgbToOklch(dB);
let ddh = doB[2] - doA[2]; if (ddh > 180) ddh -= 360; if (ddh < -180) ddh += 360;
const dMidOk = oklchToRgb([(doA[0] + doB[0]) / 2, (doA[1] + doB[1]) / 2, (doA[2] + ddh / 2 + 360) % 360]);

const greenSteps = Math.abs(cA[1] - cB[1]);
const redSteps = Math.abs(cA[0] - cB[0]);

console.log(`Độ tươi vùng giữa dải màu sáng chưa tính lớp tối (sRGB): ${vi(cSrgb, 4)}; ở OKLCH: ${vi(cOk, 4)} (gấp ${vi(cOk / cSrgb, 2)} lần, màu ${rgbToHex(midOk)}; cộng lớp tối ${vi(scrimMidAlpha, 2)} thành ${rgbToHex(midWithScrim)}).`);
console.log(`Độ tươi vùng giữa dải màu tối chưa tính lớp tối (sRGB): ${vi(rgbToOklch(dMidSrgb)[1], 4)}; ở OKLCH: ${vi(rgbToOklch(dMidOk)[1], 4)} (gấp ${vi(rgbToOklch(dMidOk)[1] / rgbToOklch(dMidSrgb)[1], 2)} lần).`);
console.log(`Số bậc nguyên 8 bit giữa hai đầu bìa sáng: kênh đỏ ${redSteps} bậc, kênh xanh lá chỉ ${greenSteps} bậc.`);
console.log(`Tương phản chữ tiêu đề trên riêng dải màu sáng (chưa tính lớp tối): góc sáng ${vi(cr(cA, cInk))} lần, vùng giữa OKLCH ${vi(cr(midOk, cInk))} lần, góc tối ${vi(cr(cB, cInk))} lần.`);
console.log(`Tương phản chữ tiêu đề khi cộng thêm lớp tối đáy: vùng giữa OKLCH (đục ${vi(scrimMidAlpha, 2)}) đạt ${vi(cr(midWithScrim, cInk))} lần, góc đáy (đục ${vi(scrimBotAlpha, 2)}) đạt ${vi(cr(botWithScrim, cInk))} lần.`);
console.log(`Tương phản chữ mục lục trên nền giấy phẳng: tên bài ${vi(cr(surf, ink))} lần, dòng phụ ${vi(cr(surf, inkMuted))} lần; chữ trên nút chính phẳng: ${vi(cr(acc, accInk))} lần.`);
