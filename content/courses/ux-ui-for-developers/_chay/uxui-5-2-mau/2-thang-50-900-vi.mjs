// Sinh thang màu 50 tới 900 từ góc màu 258 (xanh dương) bằng OKLCH và đo tương phản WCAG (bản tiếng Việt).
const toLinear = (c8) => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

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

const ratio = (a, b) => {
  const l1 = lumHex(a);
  const l2 = lumHex(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

const steps = [
  [50, 0.97, 0.02],
  [100, 0.93, 0.04],
  [200, 0.87, 0.07],
  [300, 0.79, 0.11],
  [400, 0.69, 0.15],
  [500, 0.59, 0.18],
  [600, 0.51, 0.18],
  [700, 0.44, 0.16],
  [800, 0.37, 0.13],
  [900, 0.29, 0.09],
];

const H = 258;
console.log('Bậc   L     C      H    Mã hex   So #fff  So #111827  Vai trò');
for (const [step, L, C0] of steps) {
  const { hex, C } = oklchFit(L, C0, H);
  const rw = ratio(hex, '#ffffff');
  const ri = ratio(hex, '#111827');
  let role = 'trang trí';
  if (ri >= 7.0) role = 'nền phủ nhẹ';
  else if (rw >= 7.0) role = 'chữ / di chuột mức AAA';
  else if (rw >= 4.5) role = 'nút / liên kết mức AA';
  else if (rw >= 3.0) role = 'chữ lớn / biểu tượng';
  console.log(
    `${String(step).padStart(4)}  ${vn(L, 2)}  ${vn(C, 3)}  ${H}  ${hex}  ${vn(rw, 2).padStart(6)}:1  ${vn(ri, 2).padStart(8)}:1  ${role}`
  );
}
