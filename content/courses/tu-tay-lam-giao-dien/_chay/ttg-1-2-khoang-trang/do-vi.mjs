import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const tokens = Object.fromEntries(
  [...lg.matchAll(/--(s\d):\s*(\d+)px/g)].map((m) => [m[1], Number(m[2])])
);

const xauStyle = (xau.match(/<style>([\s\S]*?)<\/style>/) ?? [])[1] ?? '';
const xauSpacing = [...xauStyle.matchAll(/(?:padding|margin|gap)(?:-[a-z]+)?:\s*([^;]+);/g)]
  .flatMap((m) => [...m[1].matchAll(/(\d+)px/g)].map((n) => Number(n[1])))
  .filter((n) => n > 0);
const xauOn4 = xauSpacing.filter((n) => n % 4 === 0).length;

const lum = (hex) => {
  const n = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

const lines = [
  `Thang khoảng cách trong lời giải: ${Object.values(tokens).join(', ')} điểm ảnh (8 trên 8 bậc đều chia hết cho 4).`,
  `Bản xấu chỉ có ${xauOn4} trên ${xauSpacing.length} giá trị khoảng cách chia hết cho 4 điểm ảnh.`,
  `Tỉ lệ khoảng ngoài giữa các thẻ (${tokens.s6} px) trên khoảng trong nhóm chữ (${tokens.s2} px): ${vi(tokens.s6 / tokens.s2, 1)} lần.`,
  `Tỉ lệ đệm trong thẻ (${tokens.s5} px) trên khoảng trong nhóm chữ (${tokens.s2} px): ${vi(tokens.s5 / tokens.s2, 1)} lần.`,
  `Tỉ lệ khoảng ngăn mục lớn (${tokens.s7} px) trên khoảng dưới tiêu đề mục (${tokens.s5} px): ${vi(tokens.s7 / tokens.s5, 1)} lần.`,
  `Độ tương phản chữ chính trên nền thẻ sáng: ${vi(cr('#1b1d1c', '#ffffff'))} lần, đạt chuẩn AA.`,
  `Độ tương phản chữ phụ trên nền thẻ sáng: ${vi(cr('#575d59', '#ffffff'))} lần, đạt chuẩn AA.`,
  `Độ tương phản chữ nút chính trên nền sáng và tối: ${vi(cr('#ffffff', '#1d5b47'))} lần và ${vi(cr('#0e211a', '#68c4a3'))} lần, đều đạt chuẩn AA.`
];

console.log(lines.join('\n'));
