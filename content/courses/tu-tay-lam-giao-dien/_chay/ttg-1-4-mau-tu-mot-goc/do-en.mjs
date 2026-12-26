// Compute exact OKLCH vs HSL contrast stability and palette contrast ratios (English output)
function oklchToLinearSrgb(L, C, H) {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function hslToLinearSrgb(h, s, l) {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return [r + m, g + m, b + m].map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  );
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lum = (rgb) => {
  const [r, g, b] = rgb.map(clamp01);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratioRgb = (a, b) => {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
const ratioOklch = (c1, c2) => ratioRgb(oklchToLinearSrgb(...c1), oklchToLinearSrgb(...c2));
const enNum = (n, d = 2) => n.toFixed(d);

const H = 38;
const light = {
  surface: [0.99, 0.003, H],
  subtle: [0.935, 0.014, H],
  ink: [0.22, 0.016, H],
  muted: [0.47, 0.016, H],
  accent: [0.50, 0.12, H],
  onAccent: [0.99, 0.003, H],
  soft: [0.93, 0.03, H],
  accentInk: [0.38, 0.09, H],
};
const dark = {
  surface: [0.23, 0.012, H],
  subtle: [0.28, 0.014, H],
  ink: [0.94, 0.008, H],
  muted: [0.74, 0.014, H],
  accent: [0.74, 0.11, H],
  onAccent: [0.18, 0.018, H],
  soft: [0.29, 0.038, H],
  accentInk: [0.86, 0.075, H],
};

let minBtnAll = 99;
let maxBtnAll = 0;
for (let deg = 0; deg < 360; deg++) {
  const r = ratioOklch([0.99, 0.003, deg], [0.50, 0.12, deg]);
  if (r < minBtnAll) minBtnAll = r;
  if (r > maxBtnAll) maxBtnAll = r;
}

const hslYellow = ratioRgb([1, 1, 1], hslToLinearSrgb(60, 58, 48));
const hslBlue = ratioRgb([1, 1, 1], hslToLinearSrgb(240, 58, 48));
const oklchOchre = ratioOklch([0.99, 0.003, 95], [0.50, 0.12, 95]);
const oklchCobalt = ratioOklch([0.99, 0.003, 250], [0.50, 0.12, 250]);

console.log(`At the same 48% lightness and 58% saturation in HSL, white text on yellow reaches only ${enNum(hslYellow)}:1 (fails AA), while blue jumps to ${enNum(hslBlue)}:1.`);
console.log(`At the same 50% lightness and 0.12 chroma in OKLCH, ochre holds ${enNum(oklchOchre)}:1 and cobalt holds ${enNum(oklchCobalt)}:1.`);
console.log(`Across all 360 hue angles in OKLCH, the primary button stays between ${enNum(minBtnAll)}:1 and ${enNum(maxBtnAll)}:1, clearing AA at every angle.`);
console.log(`Light mode (hue 38): primary ink on card reaches ${enNum(ratioOklch(light.ink, light.surface))}:1, and muted ink on the note box reaches ${enNum(ratioOklch(light.muted, light.subtle))}:1.`);
console.log(`Light mode (hue 38): primary button text reaches ${enNum(ratioOklch(light.onAccent, light.accent))}:1, and the status pill reaches ${enNum(ratioOklch(light.accentInk, light.soft))}:1.`);
console.log(`Dark mode (hue 38): primary ink on card reaches ${enNum(ratioOklch(dark.ink, dark.surface))}:1, and muted ink on the note box reaches ${enNum(ratioOklch(dark.muted, dark.subtle))}:1.`);
console.log(`Dark mode (hue 38): primary button text reaches ${enNum(ratioOklch(dark.onAccent, dark.accent))}:1, and the status pill reaches ${enNum(ratioOklch(dark.accentInk, dark.soft))}:1.`);
