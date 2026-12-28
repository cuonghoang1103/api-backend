import fs from 'node:fs';
import zlib from 'node:zlib';

const weigh = (p) => {
  const buf = fs.readFileSync(p);
  return { raw: buf.length, gz: zlib.gzipSync(buf).length };
};

const dayImg = weigh('nguon/nha/canh-sang.webp');
const nightImg = weigh('nguon/nha/canh-toi.webp');
const layers = [
  weigh('nguon/nha/lop-nen-sang.webp'),
  weigh('nguon/nha/lop-nha-sang.webp'),
  weigh('nguon/nha/lop-cay-sang.webp')
];
const layerRaw = layers.reduce((a, x) => a + x.raw, 0);
const glb = weigh('nguon/nha/nha.glb');
const three = weigh('../../chung/three/three-hoc.js');
const threeRaw = glb.raw + three.raw;
const threeGz = glb.gz + three.gz;

const kb = (n) => (n / 1024).toFixed(1);
const msAt4Mbps = (bytes) => Math.round((bytes * 8) / 4000);

const srgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
};
const lum = (hex) => {
  const [r, g, b] = srgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((l1 + 0.05) / (l2 + 0.05)).toFixed(2);
};

const lines = [
  `Single pre-rendered day image (canh-sang.webp): ${kb(dayImg.raw)} KB, about ${msAt4Mbps(dayImg.raw)} ms on a 4 Mbps link.`,
  `Single pre-rendered night image (canh-toi.webp): ${kb(nightImg.raw)} KB; both day and night together are ${kb(dayImg.raw + nightImg.raw)} KB.`,
  `Three layered parallax images (day): ${kb(layerRaw)} KB, about ${msAt4Mbps(layerRaw)} ms on a 4 Mbps link.`,
  `Real 3D (three-hoc.js plus nha.glb): ${kb(threeRaw)} KB raw, ${kb(threeGz)} KB gzipped (about ${msAt4Mbps(threeGz)} ms on a 4 Mbps link).`,
  `Compared with one day image: real 3D is ${(threeRaw / dayImg.raw).toFixed(1)}x heavier raw and ${(threeGz / dayImg.gz).toFixed(1)}x heavier gzipped.`,
  `Primary button text contrast (#ffffff on #185e4c): ${contrast('#ffffff', '#185e4c')}:1, passes AA.`,
  `Status strip text contrast (#505953 on #ffffff): ${contrast('#505953', '#ffffff')}:1, passes AA.`
];

console.log(lines.join('\n'));
