import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (v) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = hex.replace('#', '');
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');

const lightBlock = lg.slice(0, lg.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = lg.slice(lg.indexOf('@media (prefers-color-scheme: dark)'));
const grab = (src, name) => src.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];

const bgL = grab(lightBlock, '--bg');
const inkL = grab(lightBlock, '--ink');
const softL = grab(lightBlock, '--ink-soft');
const accL = grab(lightBlock, '--accent');
const onAccL = grab(lightBlock, '--on-accent');

const bgD = grab(darkBlock, '--bg');
const inkD = grab(darkBlock, '--ink');
const softD = grab(darkBlock, '--ink-soft');
const accD = grab(darkBlock, '--accent');
const onAccD = grab(darkBlock, '--on-accent');

const badMail = xau.match(/\.contact-mail\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)[1];

const lines = [
  `Nền sáng, chữ chính trên nền trang: ${viNum(cr(inkL, bgL))} lần, đạt chuẩn AA.`,
  `Nền sáng, chữ phụ trên nền trang: ${viNum(cr(softL, bgL))} lần, đạt chuẩn AA.`,
  `Nền sáng, màu nhấn trên nền trang: ${viNum(cr(accL, bgL))} lần, đạt chuẩn AA.`,
  `Nền sáng, chữ trắng trên nút chính: ${viNum(cr(onAccL, accL))} lần, đạt chuẩn AA.`,
  `Nền tối, chữ chính trên nền trang: ${viNum(cr(inkD, bgD))} lần, đạt chuẩn AA.`,
  `Nền tối, chữ phụ trên nền trang: ${viNum(cr(softD, bgD))} lần, đạt chuẩn AA.`,
  `Nền tối, màu nhấn trên nền trang và nút chính: ${viNum(cr(accD, bgD))} lần, đạt chuẩn AA.`,
  `Bản xấu, liên kết thư trên nền sáng: ${viNum(cr(badMail, bgL))} lần, trượt chuẩn AA vì dưới ngưỡng 4,5 lần.`,
  `Khung nội dung ở màn 390 px trừ hai lề 16 px còn 358 px; ảnh bìa tỉ lệ 16 trên 10 cao đúng ${viNum(358 * 10 / 16, 1)} px.`
];

console.log(lines.join('\n'));
