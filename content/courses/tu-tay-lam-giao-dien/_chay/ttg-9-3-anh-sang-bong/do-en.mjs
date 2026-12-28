// Measure light geometry, shadow tint RGB spread, and text contrast on the ceramic shelf (EN)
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

const [cr, cg, cb] = hslToRgb(222, 46, 20);
const [sr, sg, sb] = hslToRgb(222, 42, 26);

console.log(`Light ray angle from (26%, 24%) through the center: ${lightAngle.toFixed(1)} degrees (rounded to 135 degrees for the tea caddy).`);
console.log(`Cast shadow blur vs contact shadow blur: 14 px vs 4 px, which is ${(14 / 4).toFixed(1)} times softer.`);
console.log(`Light-mode contact shadow hsl(222 46% 20%): RGB (${cr}, ${cg}, ${cb}), with blue ${cb - cr} units above red.`);
console.log(`Light-mode cast shadow hsl(222 42% 26%): RGB (${sr}, ${sg}, ${sb}), with blue ${sb - sr} units above red.`);
console.log(`Light-mode heading contrast: ${contrast('#1c1d1a', '#f5f2eb').toFixed(2)}:1, muted text: ${contrast('#565851', '#f5f2eb').toFixed(2)}:1.`);
console.log(`Dark-mode heading contrast: ${contrast('#eceae4', '#13161a').toFixed(2)}:1, muted text: ${contrast('#a2a7ad', '#13161a').toFixed(2)}:1.`);
