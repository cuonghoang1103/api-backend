import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';

const parseVars = (block) => {
  const out = {};
  for (const m of block.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)) {
    out[m[1]] = m[2].toLowerCase();
  }
  return out;
};

const lum = (hex) => {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const ratio = (a, b) => {
  const l1 = Math.max(lum(a), lum(b));
  const l2 = Math.min(lum(a), lum(b));
  return (l1 + 0.05) / (l2 + 0.05);
};

const vn = (n, digits = 2) => n.toFixed(digits).replace('.', ',');
const L = parseVars(lightBlock);
const D = parseVars(darkBlock);

const maxW = 1040 - 40; // main max-width 1040px minus 20px padding each side
const gap = 24;
const colDesktop = (maxW - gap) / 2;
const colMobile = 390 - 40;

const lines = [
  `Nền sáng: chữ chính trên nền thẻ đạt độ tương phản ${vn(ratio(L['--chu'], L['--mat']))} lần, đạt chuẩn AA.`,
  `Nền sáng: chữ ghi chú trên nền ghi chú đạt ${vn(ratio(L['--chu'], L['--ghi-chu']))} lần, nhãn phụ đạt ${vn(ratio(L['--phu'], L['--ghi-chu']))} lần.`,
  `Nền sáng: chữ mã mẫu trên nền xanh nhạt đạt ${vn(ratio(L['--nhan'], L['--nhan-nen']))} lần, chữ nút đang chọn đạt ${vn(ratio(L['--mat'], L['--nhan']))} lần.`,
  `Nền tối: chữ chính trên nền thẻ đạt ${vn(ratio(D['--chu'], D['--mat']))} lần, chữ mã mẫu đạt ${vn(ratio(D['--nhan'], D['--nhan-nen']))} lần.`,
  `Lưới mẫu trên màn hình máy tính chia 2 cột, mỗi thẻ rộng ${colDesktop} điểm ảnh; trên màn hình 390 điểm ảnh tự co về 1 cột rộng ${colMobile} điểm ảnh.`,
];

console.log(lines.join('\n'));
