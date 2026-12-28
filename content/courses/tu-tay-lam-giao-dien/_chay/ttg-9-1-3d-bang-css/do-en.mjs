const degToRad = (d) => (d * Math.PI) / 180;
const fmt = (n, d = 1) => n.toFixed(d);

const srgb = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * srgb((n >> 16) & 255) + 0.7152 * srgb((n >> 8) & 255) + 0.0722 * srgb(n & 255);
};
const contrast = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const cardW = 280;
const cardH = 360;
const zTilt = (cardW / 2) * Math.sin(degToRad(10));
const diff = (d) => cardH * (d / (d - zTilt) - d / (d + zTilt));

const cubeSide = 160;
const gapBad = Math.SQRT2 * (104 - cubeSide / 2);

const widthAt = (deg) => cardW * Math.cos(degToRad(deg));

console.log(`280 x 360 card tilted 10 deg at 900 px perspective: near edge is ${fmt(diff(900))} px taller than far edge.`);
console.log(`Same card at 220 px perspective: near edge is ${fmt(diff(220))} px taller, ${fmt(diff(220) / diff(900))} times stronger distortion.`);
console.log(`160 px cube pushed by half its edge (80 px): corner seam gap is 0.0 px; pushed to 104 px leaves a ${fmt(gapBad)} px gap along each seam.`);
console.log(`Projected width at 10 deg tilt stays ${fmt(widthAt(10))} px (${fmt((widthAt(10) / cardW) * 100)}%); at 42 deg it shrinks to ${fmt(widthAt(42))} px (${fmt((widthAt(42) / cardW) * 100)}%).`);
console.log(`Light card heading contrast: ${fmt(contrast('#1b2420', '#fffdf8'), 2)}:1; light muted text: ${fmt(contrast('#525f58', '#fffdf8'), 2)}:1; dark card heading: ${fmt(contrast('#ecefe9', '#1c2320'), 2)}:1 (all meet AA).`);
console.log(`Loud right cube face in the ugly version (#fff6a8 on #2bd97c): contrast drops to ${fmt(contrast('#fff6a8', '#2bd97c'), 2)}:1, below AA.`);
