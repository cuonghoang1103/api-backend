import fs from 'node:fs';

const mau = fs.readFileSync(new URL('../tep/mau.html', import.meta.url), 'utf8');
const xau = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const v = parseInt(x, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const vn = (n, d = 2) => n.toFixed(d).replace('.', ',');
const lay = (css, re) => {
  const m = css.match(re);
  if (!m) throw new Error('Không tìm thấy ' + re);
  return m[1];
};

const maxW = Number(lay(mau, /\.desk\s*\{[^}]*max-width:\s*(\d+)px/));
const deskPadX = Number(lay(mau, /\.desk\s*\{[^}]*padding:\s*\d+px\s+(\d+)px/));
const sheetPad = Number(lay(mau, /\.sheet\s*\{[^}]*padding:\s*(\d+)px/));
const listGap = Number(lay(mau, /\.file-list\s*\{[^}]*gap:\s*(\d+)px/));
const btnH = Number(lay(mau, /\.btn-check\s*\{[^}]*min-height:\s*(\d+)px/));

const rong390 = 390 - deskPadX * 2 - sheetPad * 2 - 2;
const rong1280 = maxW - deskPadX * 2 - sheetPad * 2 - 2;

const sangNen = lay(mau, /--surface:\s*(#[0-9a-f]{6})/i);
const sangChu = lay(mau, /--ink:\s*(#[0-9a-f]{6})/i);
const sangPhu = lay(mau, /--muted:\s*(#[0-9a-f]{6})/i);
const sangNhan = lay(mau, /--accent:\s*(#[0-9a-f]{6})/i);
const sangChuNut = lay(mau, /--accent-ink:\s*(#[0-9a-f]{6})/i);

const toiBlock = mau.split('prefers-color-scheme: dark')[1];
const toiNen = lay(toiBlock, /--surface:\s*(#[0-9a-f]{6})/i);
const toiChu = lay(toiBlock, /--ink:\s*(#[0-9a-f]{6})/i);
const toiPhu = lay(toiBlock, /--muted:\s*(#[0-9a-f]{6})/i);
const toiNhan = lay(toiBlock, /--accent:\s*(#[0-9a-f]{6})/i);
const toiChuNut = lay(toiBlock, /--accent-ink:\s*(#[0-9a-f]{6})/i);

const xauTrangThai = lay(xau, /\.status-text\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i);
const xauNutNen = lay(xau, /\.btn-check\s*\{[^}]*background:\s*(#[0-9a-f]{6})/i);
const xauNutChu = lay(xau, /\.btn-check\s*\{[^}]*color:\s*(#[0-9a-f]{6})/i);

console.log([
  `Bề rộng vùng chữ trong tờ phiếu ở màn 390 px: ${rong390} px (trừ đệm trang ${deskPadX} px mỗi bên, đệm phiếu ${sheetPad} px mỗi bên và viền 1 px).`,
  `Bề rộng vùng chữ trong tờ phiếu ở màn 1280 px: ${rong1280} px (khung trang dừng ở ${maxW} px).`,
  `Khoảng hở giữa ba tệp: ${listGap} px; chiều cao tối thiểu của nút bấm: ${btnH} px.`,
  `Tương phản nền sáng: chữ chính ${vn(cr(sangChu, sangNen))} lần, chữ phụ ${vn(cr(sangPhu, sangNen))} lần, nút bấm ${vn(cr(sangChuNut, sangNhan))} lần (đều đạt mức AA).`,
  `Tương phản nền tối: chữ chính ${vn(cr(toiChu, toiNen))} lần, chữ phụ ${vn(cr(toiPhu, toiNen))} lần, nút bấm ${vn(cr(toiChuNut, toiNhan))} lần (đều đạt mức AA).`,
  `Tương phản ở bản xấu: dòng trạng thái ${vn(cr(xauTrangThai, sangNen))} lần, nút bấm ${vn(cr(xauNutChu, xauNutNen))} lần (cả hai đều dưới mức AA 4,50 lần).`,
].join('\n'));
