import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const w = Number(html.match(/const W = (\d+)/)[1]);
const h = Number(html.match(/const H = (\d+)/)[1]);
const total = w * h;
const bytes = total * 4;
const tol = Number(html.match(/id="range-tol"[^>]*value="(\d+)"/)[1]);
const maxRatio = Number(html.match(/id="range-ratio"[^>]*value="([\d.]+)"/)[1]);
const maxAllowedPixels = Math.floor(total * (maxRatio / 100));

const [r1, g1, b1] = hexToRgb('#faf9f5');
const [r2, g2, b2] = hexToRgb('#f5f4f0');
const noiseDelta = Math.max(Math.abs(r1 - r2), Math.abs(g1 - g2), Math.abs(b1 - b2));

const viInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const viDec = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const viOne = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const lines = [
  `Khung ảnh chụp: ${w} × ${h} điểm ảnh (${viInt(total)} điểm ảnh, mảng RGBA dài ${viInt(bytes)} byte).`,
  `Ngưỡng kênh màu mặc định: ${tol} trên 255; độ lệch nhiễu thanh bên ở ca máy tính nền sáng là ${noiseDelta} trên 255 nên được bỏ qua.`,
  `Ngưỡng tỉ lệ lệch mặc định: ${viOne.format(maxRatio)}%, tương đương tối đa ${viInt(maxAllowedPixels)} điểm ảnh lệch trước khi báo hỏng.`,
  `Độ mờ nền giữ nguyên trên bản đồ lệch: alpha 64 trên 255 (xấp xỉ ${viDec.format((64 / 255) * 100)}%).`,
  `Tương phản chữ chính trên thẻ sáng: ${viDec.format(contrast('#1a1f1d', '#ffffff'))} lần, đạt chuẩn AA.`,
  `Tương phản chữ phụ trên thẻ sáng: ${viDec.format(contrast('#535c58', '#ffffff'))} lần, đạt chuẩn AA.`,
  `Tương phản chữ chính trên thẻ tối: ${viDec.format(contrast('#edf1ef', '#1a2022'))} lần, đạt chuẩn AA.`,
  `Tương phản nhãn báo lệch trên nền sáng: ${viDec.format(contrast('#b42318', '#fdebe8'))} lần; trên nền tối: ${viDec.format(contrast('#f4897b', '#3c201d'))} lần.`,
  `Tương phản màu đỏ tô vùng lệch trên nền trắng: ${viDec.format(contrast('#d91b42', '#ffffff'))} lần.`,
];

console.log(lines.join('\n'));
