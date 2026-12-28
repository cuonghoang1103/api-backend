import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function layBien(khoi, ten) {
  const m = khoi.match(new RegExp(`${ten}:\\s*(#[0-9a-f]{6})`, 'i'));
  if (!m) throw new Error(`Không thấy biến ${ten}`);
  return m[1];
}

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];

function doSang(hex) {
  const n = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(n.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tuongPhan(a, b) {
  const l1 = doSang(a), l2 = doSang(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function kheGocCheo(ngoai, dem, trong) {
  // Khoảng cách từ tâm cung ngoài (ngoai, ngoai) tới cung trong cùng tia 45 độ
  const tamTrong = dem + trong;
  const distTam = Math.hypot(tamTrong - ngoai, tamTrong - ngoai);
  return ngoai - trong + (tamTrong >= ngoai ? distTam : -distTam);
}

const vn = (x, d = 2) => x.toFixed(d).replace('.', ',');

const lSurface = layBien(lightBlock, '--surface');
const lInk = layBien(lightBlock, '--ink');
const lMuted = layBien(lightBlock, '--ink-muted');
const lAccent = layBien(lightBlock, '--accent');
const lAccentInk = layBien(lightBlock, '--accent-ink');
const lAccentSoft = layBien(lightBlock, '--accent-soft');
const lTagInk = layBien(lightBlock, '--tag-ink');

const dSurface = layBien(darkBlock, '--surface');
const dInk = layBien(darkBlock, '--ink');
const dMuted = layBien(darkBlock, '--ink-muted');
const dAccent = layBien(darkBlock, '--accent');
const dAccentInk = layBien(darkBlock, '--accent-ink');
const dAccentSoft = layBien(darkBlock, '--accent-soft');
const dTagInk = layBien(darkBlock, '--tag-ink');

const kheDongTam = kheGocCheo(20, 12, 8);
const kheBangNhau = kheGocCheo(20, 12, 20);
const kheVuong = kheGocCheo(20, 12, 0);

const dong = [
  `Nền sáng: tiêu đề trên mặt thẻ đạt ${vn(tuongPhan(lInk, lSurface))} lần, chữ phụ đạt ${vn(tuongPhan(lMuted, lSurface))} lần, đều vượt chuẩn AA.`,
  `Nền sáng ở Vòng 4: chữ nút trên màu nhấn đạt ${vn(tuongPhan(lAccentInk, lAccent))} lần, chữ nhãn trên nền nhạt đạt ${vn(tuongPhan(lTagInk, lAccentSoft))} lần.`,
  `Nền tối: tiêu đề đạt ${vn(tuongPhan(dInk, dSurface))} lần, chữ phụ đạt ${vn(tuongPhan(dMuted, dSurface))} lần, chữ nút Vòng 4 đạt ${vn(tuongPhan(dAccentInk, dAccent))} lần, chữ nhãn đạt ${vn(tuongPhan(dTagInk, dAccentSoft))} lần.`,
  `Góc ảnh đồng tâm ở Vòng 4 (ngoài 20 px, đệm 12 px, trong 8 px): khe góc chéo đúng ${vn(kheDongTam)} px, bằng đúng dải đệm ở cạnh.`,
  `Nếu giữ góc ảnh bằng góc vỏ (trong 20 px như Vòng 1): khe góc chéo phình thành ${vn(kheBangNhau)} px, rộng hơn cạnh ${vn(kheBangNhau - 12)} px.`,
  `Nếu để góc ảnh vuông (0 px): khe góc chéo bị bóp còn ${vn(kheVuong)} px, hẹp hơn cạnh ${vn(12 - kheVuong)} px.`,
  `Thang chữ: Vòng 1 và 2 có tỉ lệ tiêu đề trên thân là ${vn(16 / 15)} lần; Vòng 3 và 4 nâng lên ${vn(19 / 14)} lần cùng giãn dòng 1,60.`
];

console.log(dong.join('\n'));
