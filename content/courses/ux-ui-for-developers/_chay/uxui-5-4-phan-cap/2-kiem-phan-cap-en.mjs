// Audits a UI card specification before and after visual hierarchy fixes:
// heading/body size ratio, weight gap, contrast separation, primary CTA count, and box depth.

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

const specs = [
  {
    name: 'Before (flat and loud)',
    bg: '#ffffff',
    titlePx: 18, titleWeight: 600, titleColor: '#1d2320',
    bodyPx: 16,  bodyWeight: 500,  bodyColor: '#1d2320',
    metaPx: 15,  metaWeight: 500,  metaColor: '#1d2320',
    primaryButtons: 3,
    borderedBoxes: 4,
  },
  {
    name: 'After (clear levels)',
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
  const metaAA = metaContrast >= 4.5 ? 'meta meets AA' : 'meta below AA';
  console.log(`${s.name}`);
  console.log(`  Title / body size:  ${s.titlePx}px / ${s.bodyPx}px, ${sizeRatio.toFixed(2)}x ratio (weight gap: ${weightGap})`);
  console.log(`  Primary vs. meta:   ${primaryContrast.toFixed(2)}:1 vs. ${metaContrast.toFixed(2)}:1 (gap ${contrastDelta.toFixed(2)}, ${metaAA})`);
  console.log(`  Primary buttons:    ${s.primaryButtons} | Bordered boxes: ${s.borderedBoxes}`);
}
