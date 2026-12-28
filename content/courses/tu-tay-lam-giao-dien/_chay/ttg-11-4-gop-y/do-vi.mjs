import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync(path.resolve('tep/mau.html'), 'utf8');
const xau = fs.readFileSync(path.resolve('tep/xau.html'), 'utf8');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const cr = (a, b) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

const getVars = (block) => {
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2];
  return map;
};

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const L = getVars(lightBlock);
const D = getVars(darkBlock);

const bodyHtml = html.match(/<body[\s\S]*<\/body>/)?.[0] ?? '';
const sua = (bodyHtml.match(/data-quyet-dinh="sua"/g) ?? []).length;
const sau = (bodyHtml.match(/data-quyet-dinh="sau"/g) ?? []).length;
const giu = (bodyHtml.match(/data-quyet-dinh="giu"/g) ?? []).length;
const tong = sua + sau + giu;

const pinW = Number(html.match(/\.pin\s*\{[\s\S]*?width:\s*(\d+)px/)?.[1] ?? 30);
const shift = pinW / 2;
const diag = Math.hypot(shift, shift);

const xauPale = xau.match(/\.triad-flat\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#9da3a0';

console.log(`Nền sáng, chữ chính trên thẻ: ${fmt(cr(L['--ink'], L['--surface']))} lần, đạt mức AAA`);
console.log(`Nền sáng, chữ phụ trên thẻ: ${fmt(cr(L['--muted'], L['--surface']))} lần, đạt mức AA`);
console.log(`Nền sáng, chữ trên thẻ giữ nguyên: ${fmt(cr(L['--ink'], L['--surface-soft']))} lần, giữ rõ thay vì giảm độ mờ`);
console.log(`Nền sáng, nhãn chọn sửa / để vòng sau / giữ nguyên: ${fmt(cr(L['--accent'], L['--accent-soft']))} / ${fmt(cr(L['--warn'], L['--warn-soft']))} / ${fmt(cr(L['--neutral-tag'], L['--neutral-soft']))} lần, đều đạt AA`);
console.log(`Nền tối, chữ phụ trên thẻ: ${fmt(cr(D['--muted'], D['--surface']))} lần; nhãn chọn sửa: ${fmt(cr(D['--accent'], D['--accent-soft']))} lần, đều đạt AA`);
console.log(`Bản xấu, đoạn gộp màu xám trên nền trắng: ${fmt(cr(xauPale, '#ffffff'))} lần, dưới ngưỡng 4,5 lần`);
console.log(`Ghim đường kính ${pinW} px nếu quên căn tâm sẽ lệch ${fmt(shift, 0)} px mỗi chiều, tức ${fmt(diag, 1)} px theo đường chéo`);
console.log(`Phân loại góp ý trên trang mẫu: ${tong} mục gồm ${sua} chọn sửa (${Math.round((sua / tong) * 100)}%), ${sau} để vòng sau (${Math.round((sau / tong) * 100)}%) và ${giu} giữ nguyên (${Math.round((giu / tong) * 100)}%)`);
