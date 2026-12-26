// chay/2.mjs — Measure dark-mode elevation steps and shadow visibility vs surface lightening.
// Run: node chay/2.mjs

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

// Blend black shadow rgba(0,0,0,alpha) over a base surface
function blendBlack(baseHex, alpha) {
  const [r, g, b] = hexToRgb(baseHex).map((c) => Math.round(c * (1 - alpha)));
  return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
}

const lightCanvas = '#f7f6f2';
const lightShadow = blendBlack(lightCanvas, 0.20);
const darkCanvas  = '#14181a';
const darkShadow  = blendBlack(darkCanvas, 0.40);

console.log(`Light mode shadow (20% black on ${lightCanvas}): ${lightShadow} -> contrast ${contrast(lightCanvas, lightShadow).toFixed(2)}:1`);
console.log(`Dark mode shadow  (40% black on ${darkCanvas}): ${darkShadow} -> contrast ${contrast(darkCanvas, darkShadow).toFixed(2)}:1 (barely visible)`);
console.log('');

const surfaces = [
  ['Level 0  Page canvas',     '#14181a', '#e6eae8'],
  ['Level 1  Card / sidebar',  '#1c2226', '#e6eae8'],
  ['Level 2  Popover / menu',  '#242c31', '#e6eae8'],
  ['Level 3  Modal / dialog',  '#2d373d', '#e6eae8'],
];

for (const [name, bg, fg] of surfaces) {
  const vsBase = contrast(bg, darkCanvas);
  const textRatio = contrast(fg, bg);
  console.log(
    `${name.padEnd(26)} ${bg}  vs canvas ${vsBase.toFixed(2)}:1  |  text ${fg} -> ${textRatio.toFixed(2)}:1`
  );
}
console.log(`Hairline border            #344047  vs canvas ${contrast('#344047', darkCanvas).toFixed(2)}:1  |  vs card ${contrast('#344047', '#1c2226').toFixed(2)}:1`);
