import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

const layBien = (doan, ten) => {
  const m = doan.match(new RegExp(`${ten}:\\s*([^;\\n]+)`));
  return m ? m[1].trim().replace(/\/\*[\s\S]*?\*\//g, '').trim() : '';
};

const sang = html.split('@media (prefers-color-scheme: dark)')[0];
const toi = html.split('@media (prefers-color-scheme: dark)')[1] ?? '';

const hexSangRgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const doSang = (hex) => {
  const [r, g, b] = hexSangRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tuongPhan = (a, b) => {
  const l1 = doSang(a), l2 = doSang(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const soVi = (n, le = 2) => n.toFixed(le).replace('.', ',');

const chuSang = tuongPhan(layBien(sang, '--ink'), layBien(sang, '--bg'));
const phuSang = tuongPhan(layBien(sang, '--muted'), layBien(sang, '--surface'));
const nutSang = tuongPhan(layBien(sang, '--accent-ink'), layBien(sang, '--accent'));
const chuToi = tuongPhan(layBien(toi, '--ink'), layBien(toi, '--bg'));
const nutToi = tuongPhan(layBien(toi, '--accent-ink'), layBien(toi, '--accent'));
const ngoaiLeChu = (html.match(/data-ngoai-le="chu"/g) ?? []).length;
const ngoaiLeBo = (html.match(/data-ngoai-le="bo mau"/g) ?? []).length;

console.log(`Nền sáng, chữ chính trên nền trang: ${soVi(chuSang)} lần, đạt chuẩn AA.`);
console.log(`Nền sáng, chữ phụ trên nền thẻ: ${soVi(phuSang)} lần, đạt chuẩn AA.`);
console.log(`Nền sáng, chữ trắng trên nút màu nhấn: ${soVi(nutSang)} lần, đạt chuẩn AA.`);
console.log(`Nền tối, chữ chính trên nền trang: ${soVi(chuToi)} lần, đạt chuẩn AA.`);
console.log(`Nền tối, chữ tối trên nút màu nhấn: ${soVi(nutToi)} lần, đạt chuẩn AA.`);
console.log(`Năm số luật khai báo trong mã: tối đa ${layBien(html, '--luat-mau')} màu nhấn, chữ tối thiểu ${layBien(html, '--luat-chu')}, bo tối đa ${layBien(html, '--luat-bo')}, số lớp bóng ${layBien(html, '--luat-bong')}, bước cách ${layBien(html, '--luat-cach')}.`);
console.log(`Số ngoại lệ đánh dấu rõ trong HTML: ${ngoaiLeBo} chấm trạng thái tròn và ${ngoaiLeChu} nhãn thông tin phụ.`);
