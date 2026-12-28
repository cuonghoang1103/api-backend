// Đo hình học hướng sáng, màu bóng và tương phản chữ trên kệ gốm Mộc An (bản VI)
const lx = 26, ly = 24;
const dx = 50 - lx, dy = 50 - ly;
const lightAngle = (Math.atan2(dx, -dy) * 180) / Math.PI;

function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum([r, g, b]) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a, b) {
  const l1 = relLum(hexToRgb(a)), l2 = relLum(hexToRgb(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const vn = (x, d = 1) => x.toFixed(d).replace('.', ',');
const [cr, cg, cb] = hslToRgb(222, 46, 20);
const [sr, sg, sb] = hslToRgb(222, 42, 26);

console.log(`Góc tia sáng từ tâm đèn (26%, 24%) qua tâm hình: ${vn(lightAngle, 1)} độ (chọn tròn 135 độ cho hộp trà).`);
console.log(`Độ mờ bóng đổ so với bóng tiếp xúc: 14 px trên 4 px, mềm hơn ${vn(14 / 4, 1)} lần.`);
console.log(`Bóng tiếp xúc nền sáng hsl(222 46% 20%): kênh màu RGB (${cr}, ${cg}, ${cb}), chênh kênh lam so với đỏ là ${cb - cr} đơn vị.`);
console.log(`Bóng đổ nền sáng hsl(222 42% 26%): kênh màu RGB (${sr}, ${sg}, ${sb}), chênh kênh lam so với đỏ là ${sb - sr} đơn vị.`);
console.log(`Tương phản chữ tiêu đề trên nền sáng: ${vn(contrast('#1c1d1a', '#f5f2eb'), 2)} lần, chữ phụ: ${vn(contrast('#565851', '#f5f2eb'), 2)} lần.`);
console.log(`Tương phản chữ tiêu đề trên nền tối: ${vn(contrast('#eceae4', '#13161a'), 2)} lần, chữ phụ: ${vn(contrast('#a2a7ad', '#13161a'), 2)} lần.`);
