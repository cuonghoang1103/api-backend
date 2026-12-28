import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, '..', 'tep', 'loi-giai.html'), 'utf8');

const readRule = (id) => {
  const m = html.match(new RegExp(`#${id}\\s*\\{([\\s\\S]*?)\\}`));
  if (!m) throw new Error(`Missing #${id}`);
  const o = m[1].match(/transform-origin:\s*([-\d.]+)px\s+([-\d.]+)px/);
  const r = m[1].match(/transform:\s*rotate\(([-\d.]+)deg\)/);
  return {
    pivot: [Number(o[1]), Number(o[2])],
    angle: Number(r[1]),
  };
};

const rotate = ([x, y], [px, py], deg) => {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const dx = x - px;
  const dy = y - py;
  return [px + dx * c - dy * s, py + dx * s + dy * c];
};

const applyChain = (pt, chain) => chain.reduce((p, [piv, deg]) => rotate(p, piv, deg), pt);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f = (n, d = 2) => n.toFixed(d);

const torso = readRule('torso');
const shoulder = readRule('shoulder');
const elbow = readRule('elbow');
const hand = readRule('hand');

const pShoulderInTorso = applyChain(shoulder.pivot, [[torso.pivot, torso.angle]]);
const pShoulderInShoulder = applyChain(shoulder.pivot, [[shoulder.pivot, shoulder.angle], [torso.pivot, torso.angle]]);
const pElbowInShoulder = applyChain(elbow.pivot, [[shoulder.pivot, shoulder.angle], [torso.pivot, torso.angle]]);
const pElbowInElbow = applyChain(elbow.pivot, [[elbow.pivot, elbow.angle], [shoulder.pivot, shoulder.angle], [torso.pivot, torso.angle]]);
const pWrist = applyChain(hand.pivot, [[hand.pivot, hand.angle], [elbow.pivot, elbow.angle], [shoulder.pivot, shoulder.angle], [torso.pivot, torso.angle]]);
const pTip = applyChain([186, 286], [[hand.pivot, hand.angle], [elbow.pivot, elbow.angle], [shoulder.pivot, shoulder.angle], [torso.pivot, torso.angle]]);

const totalAngle = torso.angle + shoulder.angle + elbow.angle + hand.angle;
const gapOrigin0 = dist(rotate(shoulder.pivot, [0, 0], shoulder.angle), shoulder.pivot);
const gapArmCenter = dist(rotate(shoulder.pivot, [186, 200], shoulder.angle), shoulder.pivot);
const pElbowStep3 = rotate(elbow.pivot, shoulder.pivot, shoulder.angle);
const step3ScreenPivot = [Math.round(pElbowStep3[0]), Math.round(pElbowStep3[1])];
const gapWrongElbow = dist(rotate(elbow.pivot, step3ScreenPivot, elbow.angle), elbow.pivot);

const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const color = (name, block) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
const light = html.split('@media (prefers-color-scheme: dark)')[0];
const dark = html.split('@media (prefers-color-scheme: dark)')[1];

console.log(`Shoulder pin gap after rotation: ${f(dist(pShoulderInTorso, pShoulderInShoulder))} units, settled at (${f(pShoulderInShoulder[0])}, ${f(pShoulderInShoulder[1])}).`);
console.log(`Elbow pin gap after rotation: ${f(dist(pElbowInShoulder, pElbowInElbow))} units, settled at (${f(pElbowInElbow[0])}, ${f(pElbowInElbow[1])}).`);
console.log(`Wrist pin settles at (${f(pWrist[0])}, ${f(pWrist[1])}), lifting the palm tip to (${f(pTip[0])}, ${f(pTip[1])}).`);
console.log(`Total accumulated hand angle: ${totalAngle} degrees (only ${180 + totalAngle} degrees off straight up).`);
console.log(`Missing shoulder pivot (defaults to top-left corner): shoulder pin jumps ${f(gapOrigin0)} units away.`);
console.log(`Shoulder pivot placed at upper-arm center (186, 200): shoulder pin pulls ${f(gapArmCenter)} units out of the socket.`);
console.log(`Elbow pivot set to its Step 3 screen coordinates (${step3ScreenPivot[0]}, ${step3ScreenPivot[1]}): forearm separates by ${f(gapWrongElbow)} units.`);
console.log(`Light theme title contrast: ${f(contrast(color('ink', light), color('surface', light)))}:1; muted text: ${f(contrast(color('muted', light), color('surface', light)))}:1.`);
console.log(`Dark theme title contrast: ${f(contrast(color('ink', dark), color('surface', dark)))}:1; muted text: ${f(contrast(color('muted', dark), color('surface', dark)))}:1.`);
