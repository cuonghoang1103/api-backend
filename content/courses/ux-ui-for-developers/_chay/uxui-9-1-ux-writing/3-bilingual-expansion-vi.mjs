// chay/3-bilingual-expansion-vi.mjs — đo độ giãn chữ từ tiếng Anh sang tiếng Việt và định dạng Intl
const uiStrings = [
  ['Save', 'Lưu'],
  ['Edit', 'Chỉnh sửa'],
  ['Search', 'Tìm kiếm'],
  ['Settings', 'Cài đặt'],
  ['Sign out', 'Đăng xuất'],
  ['Save changes', 'Lưu thay đổi'],
  ['Delete account', 'Xoá tài khoản'],
  ['Unsubscribe', 'Huỷ đăng ký nhận tin'],
];

const seg = new Intl.Segmenter('vi', { granularity: 'grapheme' });
const graphemes = (s) => [...seg.segment(s)].length;

console.log('TIẾNG ANH       | TIẾNG VIỆT            | ANH | VIỆT | CHÊNH LỆCH');
console.log('----------------+-----------------------+-----+------+-----------');
let sumEn = 0;
let sumVi = 0;
let maxPct = -Infinity;
let maxPair = '';
for (const [en, vi] of uiStrings) {
  const nEn = graphemes(en);
  const nVi = graphemes(vi);
  sumEn += nEn;
  sumVi += nVi;
  const pct = ((nVi - nEn) / nEn) * 100;
  if (pct > maxPct) {
    maxPct = pct;
    maxPair = `${en} thành ${vi}`;
  }
  const sign = pct >= 0 ? '+' : '';
  console.log(
    `${en.padEnd(15)} | ${vi.normalize('NFC').padEnd(21)} | ${String(nEn).padStart(3)} | ${String(nVi).padStart(4)} | ${(sign + pct.toFixed(0) + '%').padStart(10)}`
  );
}
const totalPct = (((sumVi - sumEn) / sumEn) * 100).toFixed(1).replace('.', ',');
console.log(`Tổng ký tự hiển thị: tiếng Anh ${sumEn}, tiếng Việt ${sumVi} (+${totalPct}%) · nhảy mạnh nhất: ${maxPair} (+${maxPct.toFixed(0)}%)`);

const price = 1190000;
const frame = 16.7;
const sampleDate = new Date('2026-04-09T00:00:00Z');
console.log('Định dạng số en-US:', new Intl.NumberFormat('en-US').format(price), '|', new Intl.NumberFormat('en-US').format(frame));
console.log('Định dạng số vi-VN:', new Intl.NumberFormat('vi-VN').format(price), '|', new Intl.NumberFormat('vi-VN').format(frame));
console.log('Định dạng ngày en-US:', new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' }).format(sampleDate));
console.log('Định dạng ngày vi-VN:', new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', dateStyle: 'medium' }).format(sampleDate));
