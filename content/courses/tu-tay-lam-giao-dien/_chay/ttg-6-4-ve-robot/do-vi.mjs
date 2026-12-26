// Đo trực tiếp các số liệu hình học và tương phản từ tep/mau.html và tep/xau.html (bản tiếng Việt).
import fs from 'node:fs';

const mau = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([a-z-]+)="([^"]+)"/g)].map((m) => [m[1], Number(m[2])]));
const grab = (src, re) => attrs(src.match(re)[0]);
const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');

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

// Khe đường chéo ở góc 45 độ: d*sqrt(2) + (rTrong - rNgoai)*(sqrt(2) - 1)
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

console.log(`Tỉ lệ rộng đầu trên thân ở bản mẫu: ${mHead.width} chia ${mTorso.width} bằng ${vn(mHead.width / mTorso.width)} lần (bản xấu đảo ngược còn ${vn(xHead.width / xTorso.width)} lần).`);
console.log(`Khe góc chéo quanh kính ở bản mẫu (lùi ${mInset}, bo đầu ${mHead.rx}): bo kính ${mVisor.rx} cho khe đều ${vn(gapConcentric)}; nếu giữ bằng đầu (${mHead.rx}) khe phình ra ${vn(gapEqual)}; nếu để vuông (0) khe bị bóp còn ${vn(gapSquare)}.`);
console.log(`Khe góc chéo ở bản xấu (lùi ${xInset}, đầu và kính đều bo ${xHead.rx}): khe phình từ ${xInset} lên ${vn(xGap)}.`);
console.log(`Đôi mắt bản mẫu: bán kính ${mEyes[0].r}, cách tâm ${mEyes[1].cx - mEyes[0].cx}, khoảng hở giữa hai mắt ${mEyeGap}, tâm dọc ở ${mEyes[0].cy}.`);
console.log(`Hai tay và dung lượng SVG: tay trái xoay ${mArmL} độ, tay phải xoay ${mArmR} độ; đoạn SVG lồng trực tiếp nặng ${String(mSvgBytes).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} byte.`);
console.log(`Tương phản nền sáng: vỏ so với nền khung hình ${vn(contrast(getVar(lightBlock, 'shell-lit'), getVar(lightBlock, 'stage')))} lần, mắt trên kính ${vn(contrast(getVar(lightBlock, 'eye'), getVar(lightBlock, 'visor')))} lần, mảng sáng trên bóng vỏ ${vn(contrast(getVar(lightBlock, 'shell-lit'), getVar(lightBlock, 'shell-shade')))} lần.`);
console.log(`Tương phản nền tối: vỏ so với nền khung hình ${vn(contrast(getVar(darkBlock, 'shell-lit'), getVar(darkBlock, 'stage')))} lần, mắt trên kính ${vn(contrast(getVar(darkBlock, 'eye'), getVar(darkBlock, 'visor')))} lần, mảng sáng trên bóng vỏ ${vn(contrast(getVar(darkBlock, 'shell-lit'), getVar(darkBlock, 'shell-shade')))} lần.`);
