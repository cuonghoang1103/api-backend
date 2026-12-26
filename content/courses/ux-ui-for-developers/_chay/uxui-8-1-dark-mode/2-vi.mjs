// chay/2-vi.mjs — Đo bóng đổ và các bậc bề mặt sáng dần trong dark mode (tiếng Việt).
// Chạy: node chay/2-vi.mjs

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function blendBlack(baseHex, alpha) {
  const [r, g, b] = hexToRgb(baseHex).map((c) => Math.round(c * (1 - alpha)));
  return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
}

const fmt = (n) => n.toFixed(2).replace('.', ',');

const lightCanvas = '#f7f6f2';
const lightShadow = blendBlack(lightCanvas, 0.20);
const darkCanvas = '#14181a';
const darkShadow = blendBlack(darkCanvas, 0.40);

console.log(`Bóng đổ bản sáng (20% đen trên ${lightCanvas}) ra màu ${lightShadow}: tương phản ${fmt(contrast(lightCanvas, lightShadow))}:1`);
console.log(`Bóng đổ bản tối (40% đen trên ${darkCanvas}) ra màu ${darkShadow}: tương phản ${fmt(contrast(darkCanvas, darkShadow))}:1 (gần như không thấy)`);
console.log('');

const surfaces = [
  ['Tầng 0 (nền trang)', '#14181a', '#e6eae8'],
  ['Tầng 1 (thẻ và thanh bên)', '#1c2226', '#e6eae8'],
  ['Tầng 2 (menu và chú giải nổi)', '#242c31', '#e6eae8'],
  ['Tầng 3 (hộp thoại nổi)', '#2d373d', '#e6eae8'],
];

for (const [name, bg, fg] of surfaces) {
  const vsBase = contrast(bg, darkCanvas);
  const textRatio = contrast(fg, bg);
  console.log(`${name} ${bg}: so với nền ${fmt(vsBase)}:1, chữ ${fg} đạt ${fmt(textRatio)}:1`);
}
console.log(`Viền mảnh 1px (#344047): so với nền ${fmt(contrast('#344047', darkCanvas))}:1, so với thẻ ${fmt(contrast('#344047', '#1c2226'))}:1`);
