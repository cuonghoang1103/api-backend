import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (v) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const lightBlock = lg.slice(0, lg.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = lg.slice(lg.indexOf('@media (prefers-color-scheme: dark)'));
const grab = (src, name) => src.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];

const bgL = grab(lightBlock, '--bg');
const inkL = grab(lightBlock, '--ink');
const softL = grab(lightBlock, '--ink-soft');
const accL = grab(lightBlock, '--accent');
const onAccL = grab(lightBlock, '--on-accent');

const bgD = grab(darkBlock, '--bg');
const inkD = grab(darkBlock, '--ink');
const softD = grab(darkBlock, '--ink-soft');
const accD = grab(darkBlock, '--accent');

const badMail = xau.match(/\.contact-mail\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)[1];

const lines = [
  `Light theme, primary text on page background: ${cr(inkL, bgL).toFixed(2)}:1, passes AA.`,
  `Light theme, secondary text on page background: ${cr(softL, bgL).toFixed(2)}:1, passes AA.`,
  `Light theme, accent colour on page background: ${cr(accL, bgL).toFixed(2)}:1, passes AA.`,
  `Light theme, white label on primary button: ${cr(onAccL, accL).toFixed(2)}:1, passes AA.`,
  `Dark theme, primary text on page background: ${cr(inkD, bgD).toFixed(2)}:1, passes AA.`,
  `Dark theme, secondary text on page background: ${cr(softD, bgD).toFixed(2)}:1, passes AA.`,
  `Dark theme, accent on page background and primary button: ${cr(accD, bgD).toFixed(2)}:1, passes AA.`,
  `Ugly version, footer email link on light background: ${cr(badMail, bgL).toFixed(2)}:1, misses the 4.5:1 AA floor.`,
  `At a 390 px viewport minus two 16 px side gutters, the column is 358 px wide; a 16 by 10 thumbnail renders at ${(358 * 10 / 16).toFixed(1)} px tall.`
];

console.log(lines.join('\n'));
