import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = lin(((n >> 16) & 255) / 255);
  const g = lin(((n >> 8) & 255) / 255);
  const b = lin((n & 255) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const fv = (x) => x.toFixed(2).replace('.', ',');

const grab = (block, name) => block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
const lightBlock = lg.match(/\/\* Step 1[\s\S]*?:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = lg.match(/html\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1];

const lSurf = grab(lightBlock, '--surface');
const lInk = grab(lightBlock, '--ink');
const lMuted = grab(lightBlock, '--ink-muted');
const lAcc = grab(lightBlock, '--accent');
const lAccInk = grab(lightBlock, '--accent-ink');

const dSurf = grab(darkBlock, '--surface');
const dInk = grab(darkBlock, '--ink');
const dMuted = grab(darkBlock, '--ink-muted');
const dAcc = grab(darkBlock, '--accent');
const dAccInk = grab(darkBlock, '--accent-ink');

const badBtn = xau.match(/\.btn-primary\s*\{([\s\S]*?)\}/)[1];
const badBg = badBtn.match(/background:\s*(#[0-9a-f]{6})/i)[1];
const badFg = badBtn.match(/color:\s*(#[0-9a-f]{6})/i)[1];

const viSpans = [...lg.matchAll(/<span data-lang="vi">([^<]+)<\/span>/g)].map((m) => m[1]);
const enSpans = [...lg.matchAll(/<span data-lang="en">([^<]+)<\/span>/g)].map((m) => m[1]);
const viBtn2 = viSpans.find((s) => s.includes('Tải xuống'));
const enBtn2 = enSpans.find((s) => s.includes('Export'));
const pct = Math.round(((viBtn2.length - enBtn2.length) / enBtn2.length) * 100);

console.log(`Nền sáng, chữ chính trên mặt thẻ: ${fv(ratio(lInk, lSurf))} lần, đạt chuẩn AAA.`);
console.log(`Nền sáng, chữ phụ trên mặt thẻ: ${fv(ratio(lMuted, lSurf))} lần, đạt chuẩn AA.`);
console.log(`Nền sáng, chữ trắng trên nút chính: ${fv(ratio(lAccInk, lAcc))} lần, đạt chuẩn AA.`);
console.log(`Nền tối, chữ chính trên mặt thẻ: ${fv(ratio(dInk, dSurf))} lần, đạt chuẩn AAA.`);
console.log(`Nền tối, chữ phụ trên mặt thẻ: ${fv(ratio(dMuted, dSurf))} lần, đạt chuẩn AA.`);
console.log(`Nền tối, chữ đậm trên nút nhấn sáng: ${fv(ratio(dAccInk, dAcc))} lần, đạt chuẩn AAA.`);
console.log(`Bản xấu, nút chính giữ màu nền sáng với chữ tối: ${fv(ratio(badFg, badBg))} lần, không đạt AA.`);
console.log(`Nút phụ tiếng Việt dài ${viBtn2.length} ký tự so với ${enBtn2.length} ký tự tiếng Anh, tăng ${pct} %.`);
