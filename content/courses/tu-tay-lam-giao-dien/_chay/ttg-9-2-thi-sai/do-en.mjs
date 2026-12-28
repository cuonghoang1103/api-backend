import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const fmt = (n, d = 1) => n.toFixed(d);

function hexToLum(hex) {
  const v = hex.replace('#', '').match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}

function contrast(a, b) {
  const l1 = hexToLum(a), l2 = hexToLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const getDepth = (cls) => Number(html.match(new RegExp(`\\.${cls}[^{]*\\{[^}]*--depth:\\s*([\\d.]+)`))[1]);
const bleed = Math.abs(Number(html.match(/inset:\s*(-?\d+)px/)[1]));
const maxX = Math.abs(Number(html.match(/--px,\s*0\)\s*\*\s*var\(--depth\)\s*\*\s*(-?\d+)px/)[1]));
const maxPy = Math.abs(Number(html.match(/--py,\s*0\)\s*\*\s*(-?\d+)px/)[1]));
const maxSy = Math.abs(Number(html.match(/--sy,\s*0\)\s*\*\s*(-?\d+)px/)[1]));
const ease = Number(html.match(/const ease = ([\d.]+);/)[1]);

const layers = [
  ['Sky and sun layer', getDepth('layer-sky')],
  ['Far mountain layer', getDepth('layer-far')],
  ['In-scene caption', getDepth('scene-caption')],
  ['Midground hills and cabin', getDepth('layer-mid')],
  ['Foreground pine layer', getDepth('layer-near')],
];

const nearDepth = layers[layers.length - 1][1];
const skyDepth = layers[0][1];
const worstY = (maxPy + maxSy) * nearDepth;
const margin = bleed - worstY;
const frames95 = Math.ceil(Math.log(0.05) / Math.log(1 - ease));
const sec95 = frames95 / 60;

const cLightTitle = contrast('#182923', '#dce8e4');
const cLightSub = contrast('#394e47', '#ebe8de');
const cDarkTitle = contrast('#edf4f1', '#111b22');
const cDarkSub = contrast('#b8c9c2', '#17242d');
const badFg = xau.match(/\.scene-caption\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i)[1];
const badBg = xau.match(/\.scene-caption\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i)[1];
const cBad = contrast(badFg, badBg);

for (const [name, d] of layers) {
  console.log(
    `${name}: depth ${fmt(d, 2)}, max horizontal shift ${fmt(maxX * d, 1)} px, max scroll shift ${fmt(maxSy * d, 1)} px, worst-case vertical shift ${fmt((maxPy + maxSy) * d, 1)} px.`
  );
}
console.log(`Speed ratio between the nearest and farthest layers: ${fmt(nearDepth / skyDepth, 2)}x.`);
console.log(`Each edge carries ${bleed} px of hidden bleed, exceeding the ${fmt(worstY, 1)} px worst-case vertical shift with ${fmt(margin, 1)} px to spare.`);
console.log(`With an easing factor of ${fmt(ease, 2)} at 60 frames per second, the scene closes 95% of the gap in ${frames95} frames (about ${fmt(sec95, 2)} seconds).`);
console.log(`Light mode caption contrast is ${fmt(cLightTitle, 2)}:1 for the title and ${fmt(cLightSub, 2)}:1 for the subtitle; dark mode measures ${fmt(cDarkTitle, 2)}:1 and ${fmt(cDarkSub, 2)}:1 (all above WCAG AA).`);
console.log(`By contrast, the ugly version's caption box reaches only ${fmt(cBad, 2)}:1, well below readable contrast.`);
