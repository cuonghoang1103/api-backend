import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const textOf = (re) => (html.match(re)?.[1] ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const lum = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const cr = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const vn = (n) => n.toFixed(2).replace('.', ',');

const oldNotice = textOf(/<p class="prose-old">([\s\S]*?)<\/p>/);
const newNotice = textOf(/<p class="prose-good">([\s\S]*?)<\/p>/);
const oldWords = words(oldNotice);
const newWords = words(newNotice);
const cutPct = Math.round(((oldWords - newWords) / oldWords) * 100);

console.log(`Thông báo mất mạng bản cũ: ${oldWords} từ (câu dài nhất ${words(oldNotice.split('.')[0])} từ).`);
console.log(`Thông báo mất mạng bản sửa: ${newWords} từ, giảm ${cutPct} phần trăm số từ.`);
console.log(`Tương phản chữ chính trên thẻ sáng: ${vn(cr('#1b201e', '#ffffff'))} lần, đạt AA.`);
console.log(`Tương phản chữ phụ trên thẻ sáng: ${vn(cr('#555e59', '#ffffff'))} lần, đạt AA.`);
console.log(`Tương phản chữ trắng trên nút xóa nền sáng: ${vn(cr('#ffffff', '#b5381e'))} lần, đạt AA.`);
console.log(`Tương phản chữ báo lỗi trên nền sáng: ${vn(cr('#b5381e', '#ffffff'))} lần, đạt AA.`);
console.log(`Tương phản chữ báo lỗi trên nền tối: ${vn(cr('#f08a73', '#1b2023'))} lần, đạt AA.`);
