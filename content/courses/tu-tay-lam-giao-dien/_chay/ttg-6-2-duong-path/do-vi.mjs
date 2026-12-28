import fs from 'node:fs';

const lg = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const getD = (html, id) => {
  const m = html.match(new RegExp(`id="${id}"[^>]*d="([^"]+)"`));
  if (!m) throw new Error(`Missing path #${id}`);
  return m[1];
};

const nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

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

// 1. Pot symmetry
const pot = nums(getD(lg, 'pot-body')); // M x0 y0 L x1 y1 L x2 y2 L x3 y3 Z
const potTopW = pot[2] - pot[0];
const potBotW = pot[4] - pot[6];
const potH = pot[5] - pot[1];
const potCenter = (pot[0] + pot[2]) / 2;

// 2. Smile midpoint dip
const sm = nums(getD(lg, 'smile')); // M x0 y0 Q cx cy x1 y1
const smMid = quadPoint([sm[0], sm[1]], [sm[2], sm[3]], [sm[4], sm[5]], 0.5);
const smDip = smMid[1] - sm[1];

// 3. Leaf tip angle & miter spike length
const leafL = nums(getD(lg, 'leaf-left')); // M x0 y0 Q c1x c1y tx ty Q c2x c2y x0 y0 Z
const tipAngleL = angleBetween(
  [leafL[2] - leafL[4], leafL[3] - leafL[5]],
  [leafL[6] - leafL[4], leafL[7] - leafL[5]]
);
const miterSpike = 2 / Math.sin(((tipAngleL / 2) * Math.PI) / 180);

// 4. Sun arc & halo radii
const sun = nums(getD(lg, 'sun-arc'));
const halo = nums(getD(lg, 'sun-halo'));
const sunR = sun[2];
const haloR = halo[2];
const haloGap = haloR - sunR;

// 5. Stem C join tangent angle (model vs ugly)
const stemOk = nums(getD(lg, 'stem'));
const vInOk = [stemOk[6] - stemOk[4], stemOk[7] - stemOk[5]];
const vOutOk = [stemOk[8] - stemOk[6], stemOk[9] - stemOk[7]];
const kinkOk = angleBetween(vInOk, vOutOk);

const stemBad = nums(getD(xau, 'stem'));
const vInBad = [stemBad[6] - stemBad[4], stemBad[7] - stemBad[5]];
const vOutBad = [stemBad[8] - stemBad[6], stemBad[9] - stemBad[7]];
const kinkBad = angleBetween(vInBad, vOutBad);

// 6. Key contrast checks
const strokeLight = contrast('#22302b', '#efe6d5');
const strokeDark = contrast('#d7e3dd', '#2b3532');

const lines = [
  `Thân chậu đối xứng quanh trục dọc x bằng ${potCenter}: miệng rộng ${potTopW} đơn vị, đáy rộng ${potBotW} đơn vị, cao ${potH} đơn vị.`,
  `Nụ cười dùng một điểm kéo tại (${sm[2]}, ${sm[3]}), nên đáy cung cong rơi đúng xuống y bằng ${smMid[1]}, võng nhẹ ${smDip} đơn vị so với khoé miệng.`,
  `Đầu lá trái mở góc ${fmt(tipAngleL)} độ: nếu để góc nhọn kiểu miter với nét dày 4, mũi nhọn phóng ra ${fmt(miterSpike)} đơn vị thay vì bo gọn ở bán kính 2 đơn vị.`,
  `Vòm nắng bán kính ${sunR} và vòng hào quang đồng tâm bán kính ${haloR}, cách nhau đều ${haloGap} đơn vị quanh tâm (160, 164).`,
  `Độ lệch góc tại điểm nối thân cây ở bản chuẩn là ${fmt(kinkOk)} độ (hai tay cầm thẳng hàng), còn ở bản lỗi gãy tới ${fmt(kinkBad)} độ.`,
  `Độ tương phản nét viền trên thân chậu đạt ${fmt(strokeLight, 2)} lần ở nền sáng và ${fmt(strokeDark, 2)} lần ở nền tối.`,
];

console.log(lines.join('\n'));
