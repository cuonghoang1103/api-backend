// Measure WCAG contrast ratios and key geometry for the three materials (English output).
const hexToRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const pairs = [
  ['Paper heading ink on light paper', '#211d18', '#f8f4eb'],
  ['Paper secondary ink on light paper', '#5c5448', '#f8f4eb'],
  ['Paper heading ink on dark-mode parchment', '#1e1a15', '#dfd7c8'],
  ['Metal heading ink on light brushed aluminium (darkest stop)', '#181d23', '#bcc3cb'],
  ['Metal secondary ink on light brushed aluminium (darkest stop)', '#404954', '#bcc3cb'],
  ['Metal heading ink on dark brushed titanium (brightest sheen)', '#f0f4f8', '#4c5766'],
  ['Metal secondary ink on dark brushed titanium (brightest sheen)', '#d5dde6', '#4c5766'],
  ['Neon core text on matte black housing', '#fff5ef', '#12141a'],
  ['Neon body text on matte black housing', '#ece8e4', '#12141a'],
];

for (const [label, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const level = r >= 7 ? 'meets AAA' : r >= 4.5 ? 'meets AA' : 'below AA';
  console.log(`${label}: ${r.toFixed(2)}:1, ${level}`);
}

const rOut = 16;
const bdr = 1;
const pad = 10;
const rPad = rOut - bdr;
const rIn = rPad - pad;
const diagConcentric = pad;
const diagSame = pad * Math.SQRT2 + (rOut - rPad) * (Math.SQRT2 - 1);
console.log(`Relative luminance of neon core: ${lum('#fff5ef').toFixed(2)}`);
console.log(`Concentric neon corners (outer ${rOut}, border ${bdr}, padding ${pad}, inner ${rIn}): diagonal gap is ${diagConcentric.toFixed(2)} px, matching the sides`);
console.log(`When inner radius matches outer (${rOut}): diagonal gap from inner border edge swells to ${diagSame.toFixed(2)} px`);
