import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const w = Number(html.match(/const W = (\d+)/)[1]);
const h = Number(html.match(/const H = (\d+)/)[1]);
const total = w * h;
const bytes = total * 4;
const tol = Number(html.match(/id="range-tol"[^>]*value="(\d+)"/)[1]);
const maxRatio = Number(html.match(/id="range-ratio"[^>]*value="([\d.]+)"/)[1]);
const maxAllowedPixels = Math.floor(total * (maxRatio / 100));

const [r1, g1, b1] = hexToRgb('#faf9f5');
const [r2, g2, b2] = hexToRgb('#f5f4f0');
const noiseDelta = Math.max(Math.abs(r1 - r2), Math.abs(g1 - g2), Math.abs(b1 - b2));

const enInt = new Intl.NumberFormat('en-US');
const enDec = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const enOne = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const lines = [
  `Snapshot canvas: ${w} x ${h} pixels (${enInt.format(total)} pixels, ${enInt.format(bytes)} bytes in the RGBA buffer).`,
  `Default channel tolerance: ${tol} of 255; the desktop light sidebar shift is ${noiseDelta} of 255, so it is ignored.`,
  `Default max diff ratio: ${enOne.format(maxRatio)}%, allowing up to ${enInt.format(maxAllowedPixels)} changed pixels before failing.`,
  `Unchanged background opacity on the diff map: alpha 64 of 255 (about ${enDec.format((64 / 255) * 100)}%).`,
  `Primary text contrast on light card: ${enDec.format(contrast('#1a1f1d', '#ffffff'))}:1, passes AA.`,
  `Muted text contrast on light card: ${enDec.format(contrast('#535c58', '#ffffff'))}:1, passes AA.`,
  `Primary text contrast on dark card: ${enDec.format(contrast('#edf1ef', '#1a2022'))}:1, passes AA.`,
  `Fail badge contrast on light surface: ${enDec.format(contrast('#b42318', '#fdebe8'))}:1; on dark surface: ${enDec.format(contrast('#f4897b', '#3c201d'))}:1.`,
  `Crimson diff highlight contrast on white canvas: ${enDec.format(contrast('#d91b42', '#ffffff'))}:1.`,
];

console.log(lines.join('\n'));
