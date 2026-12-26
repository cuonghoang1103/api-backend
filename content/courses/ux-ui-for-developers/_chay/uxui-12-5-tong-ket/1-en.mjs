// chay/1-en.mjs — Compute real WCAG 2.2 contrast, spacing, target size, and typography checks
// for the Before (baseline) vs After (ship-ready capstone) CSS tokens.

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function auditSpec(name, spec) {
  const lightBody = contrastRatio(spec.light.text, spec.light.bg);
  const lightMuted = contrastRatio(spec.light.muted, spec.light.bg);
  const lightBtn = contrastRatio(spec.light.btnText, spec.light.btnBg);
  const darkBody = contrastRatio(spec.dark.text, spec.dark.bg);
  const darkMuted = contrastRatio(spec.dark.muted, spec.dark.bg);
  const darkBtn = contrastRatio(spec.dark.btnText, spec.dark.btnBg);
  const spacingOk = spec.spacingsPx.every((px) => px % 4 === 0);
  const targetOk = spec.buttonHeightPx >= 44;
  const lineOk = spec.maxMeasureCh >= 45 && spec.maxMeasureCh <= 75;
  const ratio = spec.h1Px / spec.bodyPx;
  const scaleOk = ratio >= 1.5;

  const checks = [
    lightBody >= 4.5,
    lightMuted >= 4.5,
    lightBtn >= 4.5,
    darkBody >= 4.5,
    darkMuted >= 4.5,
    darkBtn >= 4.5,
    spacingOk,
    targetOk,
    lineOk,
    scaleOk,
  ];
  const passed = checks.filter(Boolean).length;

  console.log(`${name} (${passed}/${checks.length} checks passed)`);
  console.log(
    `  Light contrast: body ${lightBody.toFixed(2)}:1 | muted ${lightMuted.toFixed(2)}:1 | button ${lightBtn.toFixed(2)}:1 (AA floor 4.50:1)`
  );
  console.log(
    `  Dark contrast: body ${darkBody.toFixed(2)}:1 | muted ${darkMuted.toFixed(2)}:1 | button ${darkBtn.toFixed(2)}:1 (AA floor 4.50:1)`
  );
  console.log(
    `  Spacing on 4px grid: ${spec.spacingsPx.map((px) => `${px}px`).join(', ')} (${spacingOk ? 'on grid' : 'off grid'})`
  );
  console.log(
    `  Target and measure: button ${spec.buttonHeightPx}px (goal 44px+) | line ${spec.maxMeasureCh}ch (goal 45 to 75ch) | h1/body ${ratio.toFixed(2)}x`
  );
}

const before = {
  light: { bg: '#ffffff', text: '#555555', muted: '#999999', btnBg: '#38bdf8', btnText: '#ffffff' },
  dark: { bg: '#000000', text: '#b8b8b8', muted: '#525252', btnBg: '#38bdf8', btnText: '#ffffff' },
  spacingsPx: [13, 19],
  buttonHeightPx: 30,
  maxMeasureCh: 96,
  bodyPx: 14,
  h1Px: 18,
};

const after = {
  light: { bg: '#f7f6f2', text: '#1d2320', muted: '#59625d', btnBg: '#0f6e56', btnText: '#ffffff' },
  dark: { bg: '#14181a', text: '#e9ecea', muted: '#a5afa9', btnBg: '#6fd0ae', btnText: '#14181a' },
  spacingsPx: [24, 12, 16],
  buttonHeightPx: 44,
  maxMeasureCh: 64,
  bodyPx: 16,
  h1Px: 28,
};

auditSpec('Before: baseline checkout card', before);
console.log('');
auditSpec('After: ship-ready capstone', after);
