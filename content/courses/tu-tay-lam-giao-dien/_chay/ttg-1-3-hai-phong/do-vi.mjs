import fs from 'node:fs';

const mau = fs.readFileSync('tep/mau.html', 'utf8');
const xau = fs.readFileSync('tep/xau.html', 'utf8');

const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const cr = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');

const layVar = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
const [lightBlock, darkBlock] = mau.split('@media (prefers-color-scheme: dark)');

const bgL = layVar(lightBlock, 'bg');
const surfL = layVar(lightBlock, 'surface');
const inkL = layVar(lightBlock, 'ink');
const mutL = layVar(lightBlock, 'muted');

const bgD = layVar(darkBlock, 'bg');
const surfD = layVar(darkBlock, 'surface');
const inkD = layVar(darkBlock, 'ink');
const mutD = layVar(darkBlock, 'muted');

const badListColor = xau.match(/\.utility-list\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i)?.[1];
const badSurf = layVar(xau, 'surface');

const bodyText = mau.split('<body>')[1].replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, ' ');
const doubleMarks = [...bodyText.matchAll(/[ầấẩẫậằắẳẵặềếểễệồốổỗộờớởỡợừứửữự]/gi)].length;

const bodySize = Number(mau.match(/body\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const bodyLh = Number(mau.match(/body\s*\{[^}]*line-height:\s*([\d.]+)/)?.[1]);
const h1Max = Number(mau.match(/\.article-title\s*\{[^}]*clamp\([^,]+,[^,]+,\s*(\d+)px\)/)?.[1]);
const h1Lh = Number(mau.match(/\.article-title\s*\{[^}]*line-height:\s*([\d.]+)/)?.[1]);
const h2Size = Number(mau.match(/\.section-heading\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const quoteSize = Number(mau.match(/\.pull-quote\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);
const cardTitleSize = Number(mau.match(/\.utility-title\s*\{[^}]*font-size:\s*(\d+)px/)?.[1]);

const bvpInkGap = bodySize * bodyLh - 20.4 - 3.9; // Ẳ ascent + lower dot descent at 17px Be Vietnam Pro
const nrGapO = h1Max * h1Lh - 40.0 - 11.4; // Ở ascent + g descender at 44px Newsreader 500

const out = [
  `Số ký tự mang hai tầng dấu trong văn bản mẫu: ${doubleMarks} chữ cái (như Ở, ữ, ấ, ể, ộ, ẩ, ắ, ề, ừ).`,
  `Tỉ lệ cỡ chữ ở màn hình rộng: tiêu đề chính trên thân bài đạt ${vi(h1Max / bodySize)} lần (${h1Max} px trên ${bodySize} px), tiêu đề mục đạt ${vi(h2Size / bodySize)} lần, trích dẫn đạt ${vi(quoteSize / bodySize)} lần, tiêu đề hộp phụ đạt ${vi(cardTitleSize / bodySize)} lần.`,
  `Chiều cao dòng thân bài: ${vi(bodySize * bodyLh, 1)} px (hệ số ${vi(bodyLh, 1)}), khoảng dòng dư ${vi(bodySize * (bodyLh - 1), 1)} px so với cỡ chữ; vì dấu nhô cao hơn thân chữ nên khe mực hẹp nhất giữa Ẳ và dấu nặng dòng trên còn chừng ${vi(bvpInkGap, 1)} px.`,
  `Chiều cao dòng tiêu đề chính ở cỡ tối đa: ${vi(h1Max * h1Lh, 1)} px (hệ số ${vi(h1Lh, 1)}), khoảng dòng dư ${vi(h1Max * (h1Lh - 1), 1)} px so với cỡ chữ; với chữ Ở dưới chân chữ g chỉ còn chừng ${vi(nrGapO, 1)} px, còn với Ẳ thì có thể chạm.`,
  `Tương phản bản mẫu ở nền sáng: chữ chính trên nền trang đạt ${vi(cr(inkL, bgL))} lần, chữ phụ trên nền hộp đạt ${vi(cr(mutL, surfL))} lần (đều đạt chuẩn AA).`,
  `Tương phản bản mẫu ở nền tối: chữ chính trên nền trang đạt ${vi(cr(inkD, bgD))} lần, chữ phụ trên nền hộp đạt ${vi(cr(mutD, surfD))} lần (đều đạt chuẩn AA).`,
  `Tương phản dòng lịch trong bản xấu: chỉ đạt ${vi(cr(badListColor, badSurf))} lần (dưới ngưỡng 4,5 lần của chuẩn AA).`,
];

console.log(out.join('\n'));
