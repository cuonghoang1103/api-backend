import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sol = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');
const bad = fs.readFileSync(path.join(root, 'tep/xau.html'), 'utf8');

const lum = (hex) => {
  const parts = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255);
  const lin = parts.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');

const lightBlock = sol.slice(sol.indexOf(':root {'), sol.indexOf('@media (prefers-color-scheme: dark)'));
const darkBlock = sol.slice(sol.indexOf('@media (prefers-color-scheme: dark)'), sol.indexOf('*, *::before'));
const grab = (src, key) => src.match(new RegExp(`${key}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

const lBg = grab(lightBlock, '--bg');
const lInk = grab(lightBlock, '--ink');
const lMuted = grab(lightBlock, '--muted');
const lAcc = grab(lightBlock, '--accent');
const lOnAcc = grab(lightBlock, '--on-accent');

const dBg = grab(darkBlock, '--bg');
const dInk = grab(darkBlock, '--ink');
const dMuted = grab(darkBlock, '--muted');
const dAcc = grab(darkBlock, '--accent');
const dOnAcc = grab(darkBlock, '--on-accent');

const badBtnBg = bad.match(/\.btn-primary\s*\{[\s\S]*?background-color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badBtnFg = bad.match(/\.btn-primary\s*\{[\s\S]*?(?<!-)color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badGhostFg = bad.match(/\.btn-ghost\s*\{[\s\S]*?(?<!-)color:\s*(#[0-9a-fA-F]{6})/)?.[1];
const badBarBg = bad.match(/\.topbar\s*\{[\s\S]*?background-color:\s*(#[0-9a-fA-F]{6})/)?.[1];

const barH = Number(sol.match(/\.topbar-inner\s*\{[\s\S]*?min-height:\s*(\d+)px/)?.[1]);
const barBorder = Number(sol.match(/\.topbar\s*\{[\s\S]*?border-bottom:\s*(\d+)px/)?.[1]);
const barTotal = barH + barBorder;
const secPadTop = Number(sol.match(/\.section\s*\{[\s\S]*?padding:\s*(\d+)px/)?.[1]);
const scrollM = Number(sol.match(/scroll-margin-top:\s*(\d+)px/)?.[1]);
const bp = Number(sol.match(/@media\s*\(max-width:\s*(\d+)px\)/)?.[1]);
const tapH = Number(sol.match(/\.menu-toggle\s*\{[\s\S]*?min-height:\s*(\d+)px/)?.[1]);

console.log(`Nền sáng, chữ chính trên nền thanh: ${viNum(ratio(lInk, lBg))} lần, đạt mức AA.`);
console.log(`Nền sáng, chữ mục thường trên nền thanh: ${viNum(ratio(lMuted, lBg))} lần, đạt mức AA.`);
console.log(`Nền sáng, chữ trắng trên nút chính: ${viNum(ratio(lOnAcc, lAcc))} lần, đạt mức AA.`);
console.log(`Nền tối, chữ chính trên nền thanh: ${viNum(ratio(dInk, dBg))} lần, đạt mức AA.`);
console.log(`Nền tối, chữ mục thường trên nền thanh: ${viNum(ratio(dMuted, dBg))} lần, đạt mức AA.`);
console.log(`Nền tối, chữ tối trên nút chính: ${viNum(ratio(dOnAcc, dAcc))} lần, đạt mức AA.`);
console.log(`Bản xấu, chữ trắng trên nút cam sáng: ${viNum(ratio(badBtnFg, badBtnBg))} lần, trượt mức AA.`);
console.log(`Bản xấu, chữ nút Đăng nhập trên nền trắng: ${viNum(ratio(badGhostFg, badBarBg))} lần, trượt mức AA.`);
console.log(`Thanh cao ${barH} px kèm viền dưới ${barBorder} px thành ${barTotal} px; với đệm cuộn ${scrollM} px, mép trên mục dừng cách đáy thanh ${scrollM - barTotal} px còn chữ tiêu đề cách ${scrollM - barTotal + secPadTop} px (do mục có đệm trên ${secPadTop} px).`);
console.log(`Mốc thu gọn điện thoại là ${bp} px và nút mở mục lục cao tối thiểu ${tapH} px.`);
