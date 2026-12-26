// chay/1-button-audit-vi.mjs — đo nhãn nút chung chung so với nhãn Động từ + Đối tượng
const GENERIC = new Set([
  'ok', 'yes', 'no', 'submit', 'confirm', 'cancel', 'click here', 'next',
  'đồng ý', 'có', 'không', 'gửi', 'xác nhận', 'huỷ', 'hủy', 'bấm vào đây', 'tiếp',
]);

const pairs = [
  {
    context: 'Bỏ bài chưa lưu',
    badEn: 'OK', badVi: 'Đồng ý',
    goodEn: 'Discard draft', goodVi: 'Bỏ bản nháp',
  },
  {
    context: 'Lưu hồ sơ',
    badEn: 'Submit', badVi: 'Gửi',
    goodEn: 'Save profile', goodVi: 'Lưu hồ sơ',
  },
  {
    context: 'Gỡ khỏi nhóm',
    badEn: 'Yes', badVi: 'Có',
    goodEn: 'Remove member', goodVi: 'Gỡ thành viên',
  },
  {
    context: 'Xuất hoá đơn PDF',
    badEn: 'Click here', badVi: 'Bấm vào đây',
    goodEn: 'Download PDF', goodVi: 'Tải tệp PDF',
  },
  {
    context: 'Huỷ gói trả phí',
    badEn: 'Confirm', badVi: 'Xác nhận',
    goodEn: 'End Pro plan', goodVi: 'Huỷ gói Pro',
  },
];

const tokens = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const isGeneric = (s) => GENERIC.has(s.trim().normalize('NFC').toLowerCase());

console.log('TÌNH HUỐNG       | TRƯỚC (EN / VI)          | CHUNG | SAU (EN / VI)                 | TỪ / TIẾNG');
console.log('-----------------+--------------------------+-------+-------------------------------+-----------');
let badGenericCount = 0;
let goodGenericCount = 0;
for (const p of pairs) {
  const bGen = isGeneric(p.badEn) && isGeneric(p.badVi);
  const gGen = isGeneric(p.goodEn) || isGeneric(p.goodVi);
  if (bGen) badGenericCount++;
  if (gGen) goodGenericCount++;
  const ctx = p.context.normalize('NFC').padEnd(16);
  const beforeStr = `${p.badEn} / ${p.badVi}`.normalize('NFC').padEnd(24);
  const afterStr = `${p.goodEn} / ${p.goodVi}`.normalize('NFC').padEnd(29);
  const wStr = `${tokens(p.goodEn)} / ${tokens(p.goodVi)}`;
  console.log(`${ctx} | ${beforeStr} | ${(bGen ? 'có' : 'không').padEnd(5)} | ${afterStr} | ${wStr}`);
}
console.log(`Tổng kết: nhãn chung chung trước ${badGenericCount}/${pairs.length}, sau ${goodGenericCount}/${pairs.length} · mọi nhãn mới đều tối đa 3 từ tiếng Anh hoặc 3 tiếng tiếng Việt`);
