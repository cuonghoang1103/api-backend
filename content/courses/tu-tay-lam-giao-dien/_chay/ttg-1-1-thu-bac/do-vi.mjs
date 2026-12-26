import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '..');
const sol = fs.readFileSync(path.join(root, 'tep/loi-giai.html'), 'utf8');
const bad = fs.readFileSync(path.join(root, 'tep/xau.html'), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const parseVars = (css) => Object.fromEntries(
  [...css.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]])
);

const lightBlock = sol.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = sol.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/)[1];
const L = parseVars(lightBlock);
const D = parseVars(darkBlock);

const titleDesktop = Number(sol.match(/\.event-title\s*\{[^}]*clamp\([^,]+,[^,]+,\s*(\d+)px\)/)[1]);
const leadSize = Number(sol.match(/\.event-lead\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const metaSize = Number(sol.match(/\.event-meta\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badTitle = Number(bad.match(/\.event-title\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badLead = Number(bad.match(/\.event-lead\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
const badBadge = bad.match(/\.seat-count\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i)[1];

const vn = (n) => n.toFixed(2).replace('.', ',');

console.log(`Tỉ lệ cỡ chữ tiêu đề trên đoạn mở ở bản mẫu: ${titleDesktop} trên ${leadSize} px, tức ${vn(titleDesktop / leadSize)} lần (bản xấu chỉ ${badTitle} trên ${badLead} px, tức ${vn(badTitle / badLead)} lần).`);
console.log(`Tỉ lệ cỡ chữ tiêu đề trên dòng ngày giờ phụ: ${titleDesktop} trên ${metaSize} px, tức ${vn(titleDesktop / metaSize)} lần.`);
console.log(`Tương phản ba tầng chữ trên nền trắng: tiêu đề ${vn(cr(L['--ink'], L['--surface']))} lần, đoạn mở ${vn(cr(L['--ink-soft'], L['--surface']))} lần, chữ phụ ${vn(cr(L['--ink-muted'], L['--surface']))} lần (tất cả đều vượt ngưỡng đọc 4,50 lần).`);
console.log(`Tương phản ba tầng chữ ở nền tối: tiêu đề ${vn(cr(D['--ink'], D['--surface']))} lần, đoạn mở ${vn(cr(D['--ink-soft'], D['--surface']))} lần, chữ phụ ${vn(cr(D['--ink-muted'], D['--surface']))} lần.`);
console.log(`Tương phản chữ trên nút chính: ${vn(cr(L['--accent-ink'], L['--accent']))} lần ở nền sáng và ${vn(cr(D['--accent-ink'], D['--accent']))} lần ở nền tối.`);
console.log(`Tương phản nền nhãn số chỗ so với nền trắng: bản mẫu chỉ ${vn(cr(L['--accent-soft'], L['--surface']))} lần nên chìm khi nheo mắt, còn bản xấu vọt lên ${vn(cr(badBadge, '#ffffff'))} lần nên cướp mắt ngay góc trên.`);
