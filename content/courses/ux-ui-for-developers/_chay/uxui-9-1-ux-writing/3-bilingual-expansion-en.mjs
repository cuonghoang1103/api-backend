// chay/3-bilingual-expansion-en.mjs — measure EN to VI length expansion and Intl formatting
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

console.log('ENGLISH         | VIETNAMESE            | EN  | VI  | CHANGE');
console.log('----------------+-----------------------+-----+-----+--------');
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
    maxPair = `${en} to ${vi}`;
  }
  const sign = pct >= 0 ? '+' : '';
  console.log(
    `${en.padEnd(15)} | ${vi.normalize('NFC').padEnd(21)} | ${String(nEn).padStart(3)} | ${String(nVi).padStart(3)} | ${(sign + pct.toFixed(0) + '%').padStart(6)}`
  );
}
const totalPct = (((sumVi - sumEn) / sumEn) * 100).toFixed(1);
console.log(`Total graphemes: EN ${sumEn}, VI ${sumVi} (+${totalPct}%) · largest jump: ${maxPair} (+${maxPct.toFixed(0)}%)`);

const price = 1190000;
const frame = 16.7;
const sampleDate = new Date('2026-04-09T00:00:00Z');
console.log('Intl.NumberFormat  en-US:', new Intl.NumberFormat('en-US').format(price), '|', new Intl.NumberFormat('en-US').format(frame));
console.log('Intl.NumberFormat  vi-VN:', new Intl.NumberFormat('vi-VN').format(price), '|', new Intl.NumberFormat('vi-VN').format(frame));
console.log('Intl.DateTimeFormat en-US:', new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' }).format(sampleDate));
console.log('Intl.DateTimeFormat vi-VN:', new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', dateStyle: 'medium' }).format(sampleDate));
