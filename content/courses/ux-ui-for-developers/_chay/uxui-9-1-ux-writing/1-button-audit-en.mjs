// chay/1-button-audit-en.mjs — measure vague vs Verb + Object button labels (EN & VI)
const GENERIC = new Set([
  'ok', 'yes', 'no', 'submit', 'confirm', 'cancel', 'click here', 'next',
  'đồng ý', 'có', 'không', 'gửi', 'xác nhận', 'huỷ', 'hủy', 'bấm vào đây', 'tiếp',
]);

const pairs = [
  {
    context: 'Discard unsaved post',
    badEn: 'OK', badVi: 'Đồng ý',
    goodEn: 'Discard draft', goodVi: 'Bỏ bản nháp',
  },
  {
    context: 'Save profile form',
    badEn: 'Submit', badVi: 'Gửi',
    goodEn: 'Save profile', goodVi: 'Lưu hồ sơ',
  },
  {
    context: 'Remove member from group',
    badEn: 'Yes', badVi: 'Có',
    goodEn: 'Remove member', goodVi: 'Gỡ thành viên',
  },
  {
    context: 'Export invoice PDF',
    badEn: 'Click here', badVi: 'Bấm vào đây',
    goodEn: 'Download PDF', goodVi: 'Tải tệp PDF',
  },
  {
    context: 'Cancel subscription',
    badEn: 'Confirm', badVi: 'Xác nhận',
    goodEn: 'End Pro plan', goodVi: 'Huỷ gói Pro',
  },
];

const tokens = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const isGeneric = (s) => GENERIC.has(s.trim().normalize('NFC').toLowerCase());

console.log('CASE                     | BEFORE (EN / VI)          | GENERIC | AFTER (EN / VI)               | TOKENS (EN/VI)');
console.log('-------------------------+---------------------------+---------+-------------------------------+---------------');
let badGenericCount = 0;
let goodGenericCount = 0;
for (const p of pairs) {
  const bGen = isGeneric(p.badEn) && isGeneric(p.badVi);
  const gGen = isGeneric(p.goodEn) || isGeneric(p.goodVi);
  if (bGen) badGenericCount++;
  if (gGen) goodGenericCount++;
  const beforeStr = `${p.badEn} / ${p.badVi}`.normalize('NFC').padEnd(25);
  const afterStr = `${p.goodEn} / ${p.goodVi}`.normalize('NFC').padEnd(29);
  const wStr = `${tokens(p.goodEn)} / ${tokens(p.goodVi)}`;
  console.log(`${p.context.padEnd(24)} | ${beforeStr} | ${(bGen ? 'yes' : 'no').padEnd(7)} | ${afterStr} | ${wStr}`);
}
console.log(`Summary: generic before ${badGenericCount}/${pairs.length}, after ${goodGenericCount}/${pairs.length} · all rewritten labels are at most 3 EN words or 3 VI syllables`);
