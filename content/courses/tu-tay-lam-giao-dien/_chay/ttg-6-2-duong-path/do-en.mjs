import fs from 'node:fs';

const lg = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const getD = (html, id) => {
  const m = html.match(new RegExp(`id="${id}"[^>]*d="([^"]+)"`));
  if (!m) throw new Error(`Missing path #${id}`);
  return m[1];
};

const nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

function angleBetween(v1, v2) {
  const dot = v1[0] * v2[0] + v1[1] * v2[1];
  const mag = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]);
  return (Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180) / Math.PI;
}

function quadPoint(p0, c, p1, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
    u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
  ];
}

function lum(hex) {
  const ch = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pot = nums(getD(lg, 'pot-body'));
const potTopW = pot[2] - pot[0];
const potBotW = pot[4] - pot[6];
const potH = pot[5] - pot[1];
const potCenter = (pot[0] + pot[2]) / 2;

const sm = nums(getD(lg, 'smile'));
const smMid = quadPoint([sm[0], sm[1]], [sm[2], sm[3]], [sm[4], sm[5]], 0.5);
const smDip = smMid[1] - sm[1];

const leafL = nums(getD(lg, 'leaf-left'));
const tipAngleL = angleBetween(
  [leafL[2] - leafL[4], leafL[3] - leafL[5]],
  [leafL[6] - leafL[4], leafL[7] - leafL[5]]
);
const miterSpike = 2 / Math.sin(((tipAngleL / 2) * Math.PI) / 180);

const sun = nums(getD(lg, 'sun-arc'));
const halo = nums(getD(lg, 'sun-halo'));
const sunR = sun[2];
const haloR = halo[2];
const haloGap = haloR - sunR;

const stemOk = nums(getD(lg, 'stem'));
const vInOk = [stemOk[6] - stemOk[4], stemOk[7] - stemOk[5]];
const vOutOk = [stemOk[8] - stemOk[6], stemOk[9] - stemOk[7]];
const kinkOk = angleBetween(vInOk, vOutOk);

const stemBad = nums(getD(xau, 'stem'));
const vInBad = [stemBad[6] - stemBad[4], stemBad[7] - stemBad[5]];
const vOutBad = [stemBad[8] - stemBad[6], stemBad[9] - stemBad[7]];
const kinkBad = angleBetween(vInBad, vOutBad);

const strokeLight = contrast('#22302b', '#efe6d5');
const strokeDark = contrast('#d7e3dd', '#2b3532');

const lines = [
  `Pot body is symmetric around x = ${potCenter}: top width ${potTopW} units, base width ${potBotW} units, height ${potH} units.`,
  `Smile pulls toward (${sm[2]}, ${sm[3]}), placing its lowest point at y = ${smMid[1]}, a gentle ${smDip}-unit dip below the corners.`,
  `Left leaf tip opens at ${tipAngleL.toFixed(1)} degrees: a miter join on a 4-unit stroke juts out ${miterSpike.toFixed(1)} units instead of rounding cleanly at 2 units.`,
  `Sun dome radius is ${sunR} and concentric halo radius is ${haloR}, keeping a steady ${haloGap}-unit band around center (160, 164).`,
  `Stem join tangent bend is ${kinkOk.toFixed(1)} degrees in the model (collinear handles) versus a sharp ${kinkBad.toFixed(1)}-degree kink in the ugly version.`,
  `Ink stroke contrast on the pot body measures ${strokeLight.toFixed(2)}:1 in light mode and ${strokeDark.toFixed(2)}:1 in dark mode.`,
];

console.log(lines.join('\n'));
