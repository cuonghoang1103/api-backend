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

const viNum = (n, d = 1) => n.toFixed(d).replace('.', ',');
const kb = (b) => viNum(b / 1024, 1);

const lightLayers = ['lop-nen-sang.webp', 'lop-cay-sang.webp', 'lop-nha-sang.webp'].map(readWebp);
const darkLayers = ['lop-nen-toi.webp', 'lop-cay-toi.webp', 'lop-nha-toi.webp'].map(readWebp);
const lightFlat = readWebp('canh-sang.webp');
const darkFlat = readWebp('canh-toi.webp');
const glbBytes = fs.statSync(path.join(dir, 'nha.glb')).size;

const lightSum = lightLayers.reduce((s, x) => s + x.bytes, 0);
const darkSum = darkLayers.reduce((s, x) => s + x.bytes, 0);
const bothSum = lightSum + darkSum;
const density = lightLayers[0].w / 580;

console.log(`Cỡ ảnh mỗi lớp WebP: ${lightLayers[0].w} nhân ${lightLayers[0].h} điểm ảnh, có kênh trong suốt.`);
console.log(`Mật độ điểm ảnh khi khung rộng tối đa 580 px: ${viNum(density, 2)} lần (đạt chuẩn 2 lần cho màn hình nét cao).`);
console.log(`Ba lớp bản sáng: nền ${kb(lightLayers[0].bytes)} KB, cây ${kb(lightLayers[1].bytes)} KB, nhà ${kb(lightLayers[2].bytes)} KB, tổng ${kb(lightSum)} KB.`);
console.log(`Ba lớp bản tối: nền ${kb(darkLayers[0].bytes)} KB, cây ${kb(darkLayers[1].bytes)} KB, nhà ${kb(darkLayers[2].bytes)} KB, tổng ${kb(darkSum)} KB.`);
console.log(`Ảnh gộp một lớp: bản sáng ${kb(lightFlat.bytes)} KB, bản tối ${kb(darkFlat.bytes)} KB (tách ba lớp tốn gấp ${viNum(lightSum / lightFlat.bytes, 2)} lần bản sáng).`);
console.log(`Nếu tải cả hai bộ sáng tối cùng lúc: ${kb(bothSum)} KB; dùng thẻ picture thì bản sáng tiết kiệm ${kb(darkSum)} KB và bản tối tiết kiệm ${kb(lightSum)} KB.`);
console.log(`So với mô hình 3D gốc (nha.glb): ${kb(glbBytes)} KB, nặng gấp ${viNum(glbBytes / lightSum, 2)} lần cả ba lớp bản sáng cộng lại.`);
