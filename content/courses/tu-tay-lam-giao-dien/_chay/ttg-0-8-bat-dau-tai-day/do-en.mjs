// chay/do-en.mjs — Compute WCAG 2.1 contrast ratios and concentric corner geometry for the model
const srgb = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

const lum = (hex) => {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
};

const contrast = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

// Concentric corner diagonal gap inside border: p*sqrt(2) + (r - (R - b))*(sqrt(2) - 1)
const diagGap = (R, b, p, r) => p * Math.SQRT2 + (r - (R - b)) * (Math.SQRT2 - 1);

const lines = [
  `Light mode: body ink (#1a201d) on page background (#f6f5f0) has a contrast ratio of ${contrast('#1a201d', '#f6f5f0').toFixed(2)}:1 (meets AA and AAA).`,
  `Light mode: muted ink (#525c56) on white card (#ffffff) has a contrast ratio of ${contrast('#525c56', '#ffffff').toFixed(2)}:1 (meets AA).`,
  `Light mode: white text (#ffffff) on accent button (#0f6b54) has a contrast ratio of ${contrast('#ffffff', '#0f6b54').toFixed(2)}:1 (meets AA).`,
  `Dark mode: body ink (#e9edea) on page background (#131719) has a contrast ratio of ${contrast('#e9edea', '#131719').toFixed(2)}:1 (meets AA and AAA).`,
  `Dark mode: muted ink (#9faaa4) on card surface (#1b2124) has a contrast ratio of ${contrast('#9faaa4', '#1b2124').toFixed(2)}:1 (meets AA).`,
  `Dark mode: dark ink (#0e1f19) on accent button (#5ec9a5) has a contrast ratio of ${contrast('#0e1f19', '#5ec9a5').toFixed(2)}:1 (meets AA and AAA).`,
  `Ugly version: footer text (#b5bbb7) on white (#ffffff) drops to ${contrast('#b5bbb7', '#ffffff').toFixed(2)}:1 (below the 4.5:1 AA minimum).`,
  `Model sketch frame (16 px outer, 1 px border, 8 px padding, 7 px inner): diagonal corner gap is ${diagGap(16, 1, 8, 7).toFixed(1)} px, matching the straight edges.`,
  `Ugly sketch frame (16 px outer, 1 px border, 8 px padding, 16 px inner): diagonal corner gap widens to ${diagGap(16, 1, 8, 16).toFixed(1)} px.`,
];

console.log(lines.join('\n'));
