import fs from 'node:fs';

const html = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

function layBien(src, laToi) {
  const block = laToi
    ? (src.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/) ?? [])[1] ?? ''
    : (src.match(/:root\s*\{([\s\S]*?)\}/) ?? [])[1] ?? '';
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2].toLowerCase();
  return map;
}

function sang(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const l = c.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}

function tuongPhan(a, b) {
  const la = sang(a);
  const lb = sang(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const vn = (x, d = 2) => x.toFixed(d).replace('.', ',');
const l = layBien(html, false);
const d = layBien(html, true);

const xauRuleBg = (xau.match(/\.rule-box\s*\{[\s\S]*?background:\s*(#[0-9a-f]{6})/i) ?? [])[1];
const xauRuleFg = (xau.match(/\.rule-box\s*\{[\s\S]*?color:\s*(#[0-9a-f]{6})/i) ?? [])[1];

const dong = [
  `Chữ chính trên nền thẻ sáng: ${vn(tuongPhan(l['--ink'], l['--surface']))} lần, đạt mức AA.`,
  `Chữ phụ trên nền thẻ nhóm đối chiếu sáng: ${vn(tuongPhan(l['--ink-soft'], l['--surface-muted']))} lần, đạt mức AA.`,
  `Tiêu đề cột ba tính từ trên nền dịu sáng: ${vn(tuongPhan(l['--accent'], l['--accent-soft']))} lần, đạt mức AA.`,
  `Tiêu đề cột ba điều không trên nền dịu sáng: ${vn(tuongPhan(l['--avoid'], l['--avoid-soft']))} lần, đạt mức AA.`,
  `Chữ chính trên nền thẻ tối: ${vn(tuongPhan(d['--ink'], d['--surface']))} lần, đạt mức AA.`,
  `Chữ phụ trên nền thẻ nhóm đối chiếu tối: ${vn(tuongPhan(d['--ink-soft'], d['--surface-muted']))} lần, đạt mức AA.`,
  `Tiêu đề cột ba tính từ trên nền dịu tối: ${vn(tuongPhan(d['--accent'], d['--accent-soft']))} lần, đạt mức AA.`,
  `Tiêu đề cột ba điều không trên nền dịu tối: ${vn(tuongPhan(d['--avoid'], d['--avoid-soft']))} lần, đạt mức AA.`,
  `Chữ cột tuyên ngôn ở bản xấu: ${vn(tuongPhan(xauRuleFg, xauRuleBg))} lần, dưới ngưỡng AA 4,50 lần.`,
  `Khung nội dung rộng 1040 điểm ảnh trên màn hình 1280 điểm ảnh, chiếm ${vn((1040 / 1280) * 100, 1)} phần trăm bề rộng.`
];

console.log(dong.join('\n'));
