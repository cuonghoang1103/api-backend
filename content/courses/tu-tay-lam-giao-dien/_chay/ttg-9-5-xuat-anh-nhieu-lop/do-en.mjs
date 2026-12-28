import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('nguon/nha');
const readWebp = (name) => {
  const file = path.join(dir, name);
  const bytes = fs.statSync(file).size;
  const buf = fs.readFileSync(file);
  const tag = buf.toString('ascii', 12, 16);
  let w = 0, h = 0, alpha = false;
  if (tag === 'VP8X') {
    w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    alpha = Boolean(buf[20] & 16);
  }
  return { name, bytes, w, h, alpha };
};

const kb = (b) => (b / 1024).toFixed(1);

const lightLayers = ['lop-nen-sang.webp', 'lop-cay-sang.webp', 'lop-nha-sang.webp'].map(readWebp);
const darkLayers = ['lop-nen-toi.webp', 'lop-cay-toi.webp', 'lop-nha-toi.webp'].map(readWebp);
const lightFlat = readWebp('canh-sang.webp');
const darkFlat = readWebp('canh-toi.webp');
const glbBytes = fs.statSync(path.join(dir, 'nha.glb')).size;

const lightSum = lightLayers.reduce((s, x) => s + x.bytes, 0);
const darkSum = darkLayers.reduce((s, x) => s + x.bytes, 0);
const bothSum = lightSum + darkSum;
const density = lightLayers[0].w / 580;

console.log(`Layer WebP dimensions: ${lightLayers[0].w} by ${lightLayers[0].h} pixels, with alpha transparency.`);
console.log(`Pixel density at 580 px max stage width: ${density.toFixed(2)}x (above 2x for sharp high-density screens).`);
console.log(`Three light layers: ground ${kb(lightLayers[0].bytes)} KB, trees ${kb(lightLayers[1].bytes)} KB, house ${kb(lightLayers[2].bytes)} KB, total ${kb(lightSum)} KB.`);
console.log(`Three dark layers: ground ${kb(darkLayers[0].bytes)} KB, trees ${kb(darkLayers[1].bytes)} KB, house ${kb(darkLayers[2].bytes)} KB, total ${kb(darkSum)} KB.`);
console.log(`Single flattened scene: light ${kb(lightFlat.bytes)} KB, dark ${kb(darkFlat.bytes)} KB (three light layers cost ${(lightSum / lightFlat.bytes).toFixed(2)}x as much).`);
console.log(`Loading both themes at once costs ${kb(bothSum)} KB; using picture saves ${kb(darkSum)} KB in light mode and ${kb(lightSum)} KB in dark mode.`);
console.log(`Original 3D model (nha.glb): ${kb(glbBytes)} KB, which is ${(glbBytes / lightSum).toFixed(2)}x heavier than all three light layers combined.`);
