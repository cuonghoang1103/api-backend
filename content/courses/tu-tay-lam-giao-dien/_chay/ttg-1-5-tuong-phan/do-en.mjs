// Measure real WCAG 2.1 contrast ratios for every key pair in tep/loi-giai.html and tep/xau.html
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function luminance(hex) {
  const lin = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function blend(fgHex, alpha, bgHex) {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  const mix = fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
  return '#' + mix.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const level = (r) => (r >= 7 ? 'clears AAA' : r >= 4.5 ? 'clears AA' : 'below AA');

const scrimBottom = blend('#121715', 0.84, '#efe5cf');
const scrimMid = blend('#121715', 0.66, '#efe5cf');
const weakScrimBottom = blend('#121715', 0.35, '#efe5cf');

const pairs = [
  ['Primary ink on light card (#1b211e on #fdfcf9)', '#1b211e', '#fdfcf9'],
  ['Secondary text on light card (#565f5a on #fdfcf9)', '#565f5a', '#fdfcf9'],
  ['Secondary label on light note box (#565f5a on #f2f0e8)', '#565f5a', '#f2f0e8'],
  ['Primary ink on dark card (#e6ece8 on #1b211f)', '#e6ece8', '#1b211f'],
  ['Secondary text on dark card (#9ca8a2 on #1b211f)', '#9ca8a2', '#1b211f'],
  ['Secondary label on dark note box (#9ca8a2 on #252d2a)', '#9ca8a2', '#252d2a'],
  ['White cover title with no scrim (#ffffff on #efe5cf)', '#ffffff', '#efe5cf'],
  ['White cover title at bottom edge with 84% scrim (#ffffff on scrim)', '#ffffff', scrimBottom],
  ['Street kicker at 45% stop with 66% scrim (#e3ebe6 on scrim)', '#e3ebe6', scrimMid],
  ['White cover title at bottom edge if scrim drops to 35% (#ffffff on weak scrim)', '#ffffff', weakScrimBottom],
  ['Light accent button (#ffffff on #0f6b52)', '#ffffff', '#0f6b52'],
  ['Dark accent button (#0d1f18 on #68cfa9)', '#0d1f18', '#68cfa9'],
  ['Dark button with white text left on (#ffffff on #68cfa9)', '#ffffff', '#68cfa9'],
];

for (const [label, a, b] of pairs) {
  const r = contrastRatio(a, b);
  console.log(`${label}: ${r.toFixed(2)}:1, ${level(r)}`);
}
