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

const kb = (n) => (n / 1024).toFixed(1).replace('.', ',');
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
  return ((l1 + 0.05) / (l2 + 0.05)).toFixed(2).replace('.', ',');
};

const lines = [
  `Một ảnh dựng sẵn ban ngày (canh-sang): ${kb(dayImg.raw)} KB, tải xong trong khoảng ${msAt4Mbps(dayImg.raw)} ms trên mạng 4 Mbps.`,
  `Một ảnh dựng sẵn ban đêm (canh-toi): ${kb(nightImg.raw)} KB, hai ảnh ngày và đêm cộng lại ${kb(dayImg.raw + nightImg.raw)} KB.`,
  `Ba lớp ảnh ghép thị sai ban ngày: ${kb(layerRaw)} KB, khoảng ${msAt4Mbps(layerRaw)} ms trên mạng 4 Mbps.`,
  `Ba chiều thật (three-hoc cộng nha): ${kb(threeRaw)} KB nguyên gốc, còn ${kb(threeGz)} KB khi nén gzip (${msAt4Mbps(threeGz)} ms trên mạng 4 Mbps).`,
  `So với một ảnh ban ngày: bản ba chiều nặng gấp ${(threeRaw / dayImg.raw).toFixed(1).replace('.', ',')} lần khi chưa nén và gấp ${(threeGz / dayImg.gz).toFixed(1).replace('.', ',')} lần sau nén gzip.`,
  `Tương phản chữ nút chính trên nền xanh đậm (#ffffff trên #185e4c): ${contrast('#ffffff', '#185e4c')} lần, đạt chuẩn AA.`,
  `Tương phản chữ thanh trạng thái trên nền trắng (#505953 trên #ffffff): ${contrast('#505953', '#ffffff')} lần, đạt chuẩn AA.`
];

console.log(lines.join('\n'));
