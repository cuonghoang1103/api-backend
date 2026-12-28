// Tính tỉ lệ tương phản WCAG 2.1 và ngân sách khung hình của bản mẫu (tiếng Việt)
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

const tiLe = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const so = (n) => n.toFixed(2).replace('.', ',');
const so1 = (n) => n.toFixed(1).replace('.', ',');

const cap = [
  ['Chữ chính trên nền thẻ sáng', '#18201d', '#ffffff'],
  ['Chữ nút Liên hệ trên nền nhấn sáng', '#ffffff', '#145c4b'],
  ['Chữ phụ trước khi sửa trên nền thẻ sáng', '#9aa39f', '#ffffff'],
  ['Chữ phụ sau khi sửa trên nền thẻ sáng', '#4b5752', '#ffffff'],
  ['Nhãn đạt ngưỡng trước khi sửa ở nền sáng', '#68b89b', '#e6f4ee'],
  ['Nhãn đạt ngưỡng sau khi sửa ở nền sáng', '#0e5a46', '#e6f4ee'],
  ['Chữ nút Liên hệ trên nền nhấn tối', '#10211c', '#6fd0ae'],
  ['Chữ phụ trước khi sửa trên nền thẻ tối', '#56635e', '#1b2220'],
  ['Chữ phụ sau khi sửa trên nền thẻ tối', '#a6b4ae', '#1b2220'],
  ['Nhãn đạt ngưỡng sau khi sửa ở nền tối', '#86dec0', '#16342a']
];

for (const [ten, a, b] of cap) {
  const r = tiLe(a, b);
  const ket = r >= 4.5 ? 'đạt chuẩn AA' : 'chưa đạt chuẩn AA';
  console.log(`${ten}: ${so(r)} lần, ${ket}`);
}

const nganSach = 1000 / 60;
const truocMs = 38.4;
const sauMs = 9.2;
console.log(`Ngân sách mỗi khung hình ở 60 Hz: ${so1(nganSach)} ms`);
console.log(`Số giả định minh hoạ khung cuộn trên bảng mẫu trước khi sửa: ${so1(truocMs)} ms, vượt ngân sách ${so1(truocMs - nganSach)} ms`);
console.log(`Số giả định minh hoạ khung cuộn trên bảng mẫu sau khi sửa: ${so1(sauMs)} ms, còn dư ${so1(nganSach - sauMs)} ms`);
