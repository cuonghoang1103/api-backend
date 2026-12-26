import fs from 'node:fs';

const lg = fs.readFileSync('tep/loi-giai.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const so = (n, d = 2) => n.toFixed(d).replace('.', ',');
const num = (txt, re) => Number((txt.match(re) ?? [])[1]);

const durPlay = num(lg, /\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durCalm = num(lg, /\.mood-calm\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durCrisp = num(lg, /\.mood-crisp\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);
const durQuiet = num(lg, /\.btn-quiet\s*\{[^}]*--dur:\s*(\d+)ms/);
const durBadCrisp = num(xau, /\.mood-crisp\s+\.btn\s*\{[^}]*--dur:\s*(\d+)ms/);

const lagPlay = num(lg, /\.btn-icon\s*\{[^}]*--lag:\s*(\d+)ms/);
const lagBad = num(xau, /\.btn-icon\s*\{[^}]*--lag:\s*(\d+)ms/);

const [, sx, sy] = lg.match(/24%\s*\{[^}]*scale\(([\d.]+),\s*([\d.]+)\)/) ?? [];
const [, bx, by] = xau.match(/24%\s*\{[^}]*scale\(([\d.]+),\s*([\d.]+)\)/) ?? [];
const areaGood = Number(sx) * Number(sy);
const areaBad = Number(bx) * Number(by);

const lines = [
  `Diện tích nút lúc dẹt ở bản chuẩn: ${so(areaGood)} lần diện tích gốc (chỉ giảm ${so((1 - areaGood) * 100, 1)} %), gần như giữ nguyên thể tích (trên màn hình là diện tích).`,
  `Diện tích nút lúc co ở bản xấu: ${so(areaBad)} lần diện tích gốc (hụt mất ${so((1 - areaBad) * 100, 1)} %), nên nút trông như tụt nhỏ ra xa.`,
  `Độ trễ mũi tên theo sau: ${lagPlay} ms, chiếm ${so((lagPlay / durPlay) * 100, 1)} % tổng nhịp ${durPlay} ms; ở bản xấu là ${lagBad} ms (${so((lagBad / durPlay) * 100, 1)} %).`,
  `Thời lượng bốn nhóm nút trong bản chuẩn: lặp lại ${durQuiet} ms, sắc gọn ${durCrisp} ms, điềm tĩnh ${durCalm} ms, vui tay ${durPlay} ms.`,
  `Nút xác nhận ở bản xấu kéo dài tới ${durBadCrisp} ms, chậm gấp ${so(durBadCrisp / durCrisp, 0)} lần bản sắc gọn.`,
];

console.log(lines.join('\n'));
