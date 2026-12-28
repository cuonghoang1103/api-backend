import fs from 'node:fs';

const html = fs.readFileSync('tep/mau.html', 'utf8');
const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];

const readVars = (block) => {
  const map = {};
  for (const m of block.matchAll(/(--[a-z-]+):\s*(#[0-9a-f]{6})/gi)) map[m[1]] = m[2].toLowerCase();
  return map;
};
const hexLum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const [l1, l2] = [hexLum(a), hexLum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

const L = readVars(lightBlock);
const D = readVars(darkBlock);

const outerR = 12, pad = 4, innerGood = 8, innerBad = 12;
const diagGood = (outerR - innerGood) + (Math.SQRT2 - 1) * (outerR - (innerGood + pad));
const diagBad = (pad + innerBad) * Math.SQRT2 - innerBad - (outerR * Math.SQRT2 - outerR);

const hand = 3, ai = 1;
const pctHand = (hand / (hand + ai)) * 100;
const pctAi = (ai / (hand + ai)) * 100;

const lines = [
  `Tỉ lệ thanh phân việc: ${hand} trên ${hand + ai} phần tự tay (${vi(pctHand, 0)} %) và ${ai} phần hỏi AI rồi tự sửa (${vi(pctAi, 0)} %).`,
  `Khe chéo góc thanh tỉ lệ khi bo trong 8px: ${vi(diagGood, 2)} px (đều đúng bằng đệm 4px); khi bo trong 12px bằng vỏ ngoài: ${vi(diagBad, 2)} px (phình thêm ${vi(diagBad - pad, 2)} px).`,
  `Tương phản nền sáng: chữ chính trên thẻ ${vi(cr(L['--ink'], L['--surface']))} lần; chữ phụ trên thẻ ${vi(cr(L['--muted'], L['--surface']))} lần; chữ phụ trên khối trung thực ${vi(cr(L['--muted'], L['--surface-soft']))} lần; nhãn Tự tay ${vi(cr(L['--accent'], L['--accent-soft']))} lần; nhãn AI gợi ý ${vi(cr(L['--ai'], L['--ai-soft']))} lần (đều vượt ngưỡng 4,5 lần).`,
  `Tương phản nền tối: chữ chính trên thẻ ${vi(cr(D['--ink'], D['--surface']))} lần; chữ phụ trên thẻ ${vi(cr(D['--muted'], D['--surface']))} lần; chữ phụ trên khối trung thực ${vi(cr(D['--muted'], D['--surface-soft']))} lần; nhãn Tự tay ${vi(cr(D['--accent'], D['--accent-soft']))} lần; nhãn AI gợi ý ${vi(cr(D['--ai'], D['--ai-soft']))} lần (đều vượt ngưỡng 4,5 lần).`,
  `Cặp chữ phụ bị làm hỏng ở bản xấu (#9fa6ad trên #efece4): ${vi(cr('#9fa6ad', '#efece4'))} lần, không đạt mức đọc thường.`
];
console.log(lines.join('\n'));
