// Do thong so the giao dien truoc va sau khi sua phan cap thi giac.
// Ban tieng Viet, dung dau phay thap phan.

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const fmtVi = (n) => n.toFixed(2).replace('.', ',');

const specs = [
  {
    name: 'Trước khi sửa (phẳng và rối)',
    bg: '#ffffff',
    titlePx: 18, titleWeight: 600, titleColor: '#1d2320',
    bodyPx: 16,  bodyWeight: 500,  bodyColor: '#1d2320',
    metaPx: 15,  metaWeight: 500,  metaColor: '#1d2320',
    primaryButtons: 3,
    borderedBoxes: 4,
  },
  {
    name: 'Sau khi sửa (rõ bậc)',
    bg: '#ffffff',
    titlePx: 24, titleWeight: 700, titleColor: '#1d2320',
    bodyPx: 16,  bodyWeight: 400,  bodyColor: '#1d2320',
    metaPx: 14,  metaWeight: 400,  metaColor: '#59625d',
    primaryButtons: 1,
    borderedBoxes: 1,
  },
];

for (const s of specs) {
  const sizeRatio = s.titlePx / s.bodyPx;
  const weightGap = s.titleWeight - s.bodyWeight;
  const primaryContrast = contrast(s.titleColor, s.bg);
  const metaContrast = contrast(s.metaColor, s.bg);
  const contrastDelta = primaryContrast - metaContrast;
  const metaAA = metaContrast >= 4.5 ? 'chữ phụ đạt AA' : 'chữ phụ chưa đạt AA';
  console.log(`${s.name}`);
  console.log(`  Cỡ tiêu đề / chữ thân: ${s.titlePx}px / ${s.bodyPx}px, gấp ${fmtVi(sizeRatio)} lần (chênh độ đậm: ${weightGap})`);
  console.log(`  Chữ chính / chữ phụ:   ${fmtVi(primaryContrast)}:1 và ${fmtVi(metaContrast)}:1 (chênh ${fmtVi(contrastDelta)}, ${metaAA})`);
  console.log(`  Số nút chính:          ${s.primaryButtons} | Số khung viền: ${s.borderedBoxes}`);
}
