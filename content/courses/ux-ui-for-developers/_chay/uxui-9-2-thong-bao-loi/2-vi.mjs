// chay/2-vi.mjs — Phân loại mức xác nhận theo khả năng hoàn tác và phạm vi ảnh hưởng, kiểm tra cặp nút.
const actions = [
  { name: 'Lưu trữ 1 ghi chú', reversible: true, blast: 'single', badButtons: ['Huỷ', 'OK'], goodButtons: ['Hoàn tác (thanh 5 giây)'] },
  { name: 'Xoá 1 bản nháp', reversible: true, blast: 'single', badButtons: ['Không', 'Có'], goodButtons: ['Hoàn tác (thanh 5 giây)'] },
  { name: 'Thu hồi khoá API', reversible: false, blast: 'single', badButtons: ['Huỷ', 'Xác nhận'], goodButtons: ['Giữ khoá', 'Thu hồi khoá'] },
  { name: 'Huỷ gói Pro', reversible: false, blast: 'account', badButtons: ['Huỷ', 'Huỷ'], goodButtons: ['Giữ gói Pro', 'Huỷ gói'] },
  { name: 'Xoá workspace (14 người)', reversible: false, blast: 'multi', badButtons: ['Huỷ', 'OK'], goodButtons: ['Giữ workspace', 'Gõ tên và Xoá'] },
];

const pickPattern = ({ reversible, blast }) => {
  if (reversible) return 'Làm ngay kèm thanh Hoàn tác (5 đến 8 giây)';
  if (blast === 'multi') return 'Hộp thoại bắt gõ lại tên';
  return 'Hộp thoại gọi đúng tên hành động';
};

const CHUNG_CHUNG = /^(ok|có|không|xác nhận|gửi|huỷ)$/i;

console.log('Bảng chọn mức xác nhận theo rủi ro:');
for (const a of actions) {
  const pattern = pickPattern(a);
  const badAmbiguous = a.badButtons.some((b) => CHUNG_CHUNG.test(b));
  const goodAmbiguous = a.goodButtons.some((b) => CHUNG_CHUNG.test(b));
  const badPair = a.badButtons.join(' / ');
  const goodPair = a.goodButtons.join(' / ');
  console.log(`  ${a.name.padEnd(25)} | hoàn tác: ${a.reversible ? 'có   ' : 'không'} | ${pattern}`);
  console.log(`    nút cũ: ${badPair} (${badAmbiguous ? 'mơ hồ' : 'rõ ràng'}) | nút mới: ${goodPair} (${goodAmbiguous ? 'mơ hồ' : 'rõ ràng'})`);
}
