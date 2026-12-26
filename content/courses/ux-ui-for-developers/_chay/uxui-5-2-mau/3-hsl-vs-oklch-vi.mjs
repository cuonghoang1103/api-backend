// So sánh độ sáng biểu kiến giữa HSL (L = 50%) và OKLCH (L = 0,54) trên bốn màu trạng thái (bản tiếng Việt).
const toLinear = (c8) => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const hslToHex = (h, s, l) => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const bytes = [r, g, b].map((v) => Math.round((v + m) * 255));
  return '#' + bytes.map((v) => v.toString(16).padStart(2, '0')).join('');
};

const oklchToLinearRgb = (L, C, H) => {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
};

const inGamut = (rgb) => rgb.every((v) => v >= 0 && v <= 1);

const oklchFit = (L, C, H) => {
  let lo = 0;
  let hi = C;
  let usedC = C;
  let rgb = oklchToLinearRgb(L, C, H);
  if (!inGamut(rgb)) {
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearRgb(L, mid, H))) lo = mid;
      else hi = mid;
    }
    usedC = Math.floor(lo * 1000) / 1000;
    rgb = oklchToLinearRgb(L, usedC, H);
  }
  const bytes = rgb.map((v) => Math.round(Math.min(1, Math.max(0, fromLinear(v))) * 255));
  const hex = '#' + bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  return { hex, C: usedC };
};

const lumHex = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratioWhite = (hex) => 1.05 / (lumHex(hex) + 0.05);
const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

console.log('HSL (độ sáng 50%, độ bão hoà 75%):');
for (const [name, h] of [['lỗi       ', 0], ['cảnh báo  ', 48], ['thành công', 142], ['thông tin ', 220]]) {
  const hex = hslToHex(h, 0.75, 0.5);
  const r = ratioWhite(hex);
  console.log(`  ${name}  góc ${String(h).padStart(3)}  ${hex}  ${vn(r, 2).padStart(5)}:1  ${r >= 4.5 ? 'đạt mức AA' : 'trượt mức AA'}`);
}
console.log('OKLCH (độ sáng 0,54, độ bão hoà tối đa 0,14 trong dải sRGB):');
for (const [name, h] of [['lỗi       ', 25], ['cảnh báo  ', 75], ['thành công', 150], ['thông tin ', 255]]) {
  const { hex, C } = oklchFit(0.54, 0.14, h);
  const r = ratioWhite(hex);
  console.log(`  ${name}  C = ${vn(C, 3)}, góc ${String(h).padStart(3)}  ${hex}  ${vn(r, 2).padStart(5)}:1  ${r >= 4.5 ? 'đạt mức AA' : 'trượt mức AA'}`);
}
