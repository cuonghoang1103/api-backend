// Measure WCAG 2.1 contrast ratios and corner geometry for ttg-2-2-the-khoa-hoc (English)
function srgbToLin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const pairs = [
  ['Light title (#1a1f1c on #ffffff)', '#1a1f1c', '#ffffff'],
  ['Light description (#555e58 on #ffffff)', '#555e58', '#ffffff'],
  ['Light metadata (#646e68 on #ffffff)', '#646e68', '#ffffff'],
  ['Light chapter pill (#0d634d on #e6f2ec)', '#0d634d', '#e6f2ec'],
  ['Dark title (#eef1ef on #1b2123)', '#eef1ef', '#1b2123'],
  ['Dark metadata (#8f9a94 on #1b2123)', '#8f9a94', '#1b2123'],
  ['Dark chapter pill (#7ad9b7 on #1a352d)', '#7ad9b7', '#1a352d'],
  ['Ugly draft metadata (#adb3af on #ffffff)', '#adb3af', '#ffffff'],
];

for (const [label, fg, bg] of pairs) {
  const r = contrast(fg, bg);
  const status = r >= 4.5 ? 'clears WCAG AA' : 'fails WCAG AA';
  console.log(`${label}: ${r.toFixed(2)}:1, ${status}`);
}

const rOut = 16;
const pad = 8;
const diagGap = (rIn) => pad * Math.SQRT2 + (rIn - rOut) * (Math.SQRT2 - 1);
const containerInner = 1088 - 24 * 2;
const cardW = (containerInner - 24 * 2) / 3;
const coverW = cardW - pad * 2;
const coverH = (coverW * 9) / 16;

console.log(`Diagonal gap with 8px inner radius (concentric): ${diagGap(8).toFixed(1)} px, matching the ${pad} px straight edge`);
console.log(`Diagonal gap with 16px inner radius (equal to outer): widens to ${diagGap(16).toFixed(1)} px`);
console.log(`Diagonal gap with 0px inner radius (square corner): pinches down to ${diagGap(0).toFixed(1)} px`);
console.log(`16:9 cover on a ${cardW.toFixed(1)} px card: ${coverW.toFixed(1)} x ${coverH.toFixed(1)} px (ratio ${(coverW / coverH).toFixed(2)})`);
