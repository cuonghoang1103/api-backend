// Measures exact geometry, corner diagonal gaps, and WCAG contrast directly from tep/mau.html and tep/xau.html (English output).
import fs from 'node:fs';

const mau = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([a-z-]+)="([^"]+)"/g)].map((m) => [m[1], Number(m[2])]));
const grab = (src, re) => attrs(src.match(re)[0]);

const mHead = grab(mau, /<clipPath id="clip-head">[\s\S]*?<rect[^>]+>/);
const mTorso = grab(mau, /<clipPath id="clip-torso">[\s\S]*?<rect[^>]+>/);
const mVisor = grab(mau, /<rect id="visor"[^>]+>/);
const mEyesBlock = mau.match(/<g id="eyes">[\s\S]*?<\/g>/)[0];
const mEyes = [...mEyesBlock.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+(?:\.\d+)?)" class="eye"\/>/g)].map((m) => ({
  cx: Number(m[1]), cy: Number(m[2]), r: Number(m[3]),
}));
const mArmL = mau.match(/id="arm-left"\s+transform="rotate\((-?\d+)/)[1];
const mArmR = mau.match(/id="arm-right"\s+transform="rotate\((-?\d+)/)[1];
const mSvgBytes = Buffer.byteLength(mau.match(/<svg[\s\S]*?<\/svg>/)[0], 'utf8');

const xHead = grab(xau, /<clipPath id="bad-head">[\s\S]*?<rect[^>]+>/);
const xTorso = grab(xau, /<clipPath id="bad-torso">[\s\S]*?<rect[^>]+>/);
const xVisor = grab(xau, /<rect id="visor"[^>]+>/);

// 45-degree diagonal gap between outer and inner rounded corners: d*sqrt(2) + (rIn - rOut)*(sqrt(2) - 1)
const diagGap = (rOut, inset, rIn) => inset * Math.SQRT2 + (rIn - rOut) * (Math.SQRT2 - 1);

const hexToLum = (hex) => {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [l1, l2] = [hexToLum(a), hexToLum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const getVar = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
const lightBlock = mau.split('@media (prefers-color-scheme: dark)')[0];
const darkBlock = mau.split('@media (prefers-color-scheme: dark)')[1];

const mInset = mVisor.x - mHead.x;
const xInset = xVisor.x - xHead.x;
const mEyeGap = mEyes[1].cx - mEyes[0].cx - mEyes[0].r * 2;
const gapConcentric = diagGap(mHead.rx, mInset, mVisor.rx);
const gapEqual = diagGap(mHead.rx, mInset, mHead.rx);
const gapSquare = diagGap(mHead.rx, mInset, 0);
const xGap = diagGap(xHead.rx, xInset, xVisor.rx);

console.log(`Head-to-torso width ratio in the model: ${mHead.width} / ${mTorso.width} = ${(mHead.width / mTorso.width).toFixed(2)}x (ugly draft flips it to ${(xHead.width / xTorso.width).toFixed(2)}x).`);
console.log(`Diagonal corner gap on the model (inset ${mInset}, head rx ${mHead.rx}): visor rx ${mVisor.rx} holds an even ${gapConcentric.toFixed(2)}; matching head rx (${mHead.rx}) swells the gap to ${gapEqual.toFixed(2)}; a square inner corner (0) pinches it to ${gapSquare.toFixed(2)}.`);
console.log(`Diagonal corner gap on the ugly draft (inset ${xInset}, both rx ${xHead.rx}): gap swells from ${xInset} to ${xGap.toFixed(2)}.`);
console.log(`Eyes in the model: radius ${mEyes[0].r}, center-to-center ${mEyes[1].cx - mEyes[0].cx}, inner gap ${mEyeGap}, vertical center ${mEyes[0].cy}.`);
console.log(`Arms and SVG size: left arm ${mArmL} deg, right arm ${mArmR} deg; inline SVG weighs ${mSvgBytes.toLocaleString('en-US')} bytes.`);
console.log(`Light theme contrast: shell against frame background ${contrast(getVar(lightBlock, 'shell-lit'), getVar(lightBlock, 'stage')).toFixed(2)}:1, eye on visor ${contrast(getVar(lightBlock, 'eye'), getVar(lightBlock, 'visor')).toFixed(2)}:1, lit vs shaded shell ${contrast(getVar(lightBlock, 'shell-lit'), getVar(lightBlock, 'shell-shade')).toFixed(2)}:1.`);
console.log(`Dark theme contrast: shell against frame background ${contrast(getVar(darkBlock, 'shell-lit'), getVar(darkBlock, 'stage')).toFixed(2)}:1, eye on visor ${contrast(getVar(darkBlock, 'eye'), getVar(darkBlock, 'visor')).toFixed(2)}:1, lit vs shaded shell ${contrast(getVar(darkBlock, 'shell-lit'), getVar(darkBlock, 'shell-shade')).toFixed(2)}:1.`);
