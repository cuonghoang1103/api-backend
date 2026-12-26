// chay/2-voice-jargon-lint-vi.mjs — kiểm tra lệch xưng hô và thuật ngữ kỹ thuật trên câu mẫu tiếng Việt
const USER_PRONOUNS = ['quý khách', 'anh/chị', 'người dùng', 'bạn'];
const SELF_PRONOUNS = ['chúng tôi', 'hệ thống', 'mình'];
const JARGON_PATTERNS = [
  /\b(?:lỗi|error|http)\s*(?:4\d\d|5\d\d)\b/gi,
  /\b(?:ERR_[A-Z0-9_]+|[A-Z]{2,}_[A-Z0-9_]+)\b/g,
  /\b(?:tokens?|sessions?|null|entit(?:y|ies)|records?|sync|validate|databases?|endpoints?)\b/gi,
];

const beforeSamples = [
  'Quý khách vui lòng nhập email để hệ thống validate record trong database.',
  'Lỗi 403: Session token của bạn đã hết hạn hoặc trả về null.',
  'Người dùng cần chờ chúng tôi sync entity trước khi tiếp tục.',
  'Anh/chị có muốn gửi lại yêu cầu tới endpoint không?',
];

const afterSamples = [
  'Nhập email để mình kiểm tra tài khoản của bạn.',
  'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại để tiếp tục nhé.',
  'Dữ liệu đang được cập nhật. Chờ vài giây rồi bạn thử lại.',
  'Bạn có muốn gửi lại mã xác nhận không?',
];

function lintCopy(messages) {
  const raw = messages.join(' ').normalize('NFC');
  const lower = raw.toLowerCase();
  const userPronouns = USER_PRONOUNS.filter((p) => lower.includes(p));
  const selfPronouns = SELF_PRONOUNS.filter((p) => lower.includes(p));
  const jargon = [...new Set(JARGON_PATTERNS.flatMap((re) =>
    [...raw.matchAll(re)].map((m) => (re.flags.includes('i') ? m[0].toLowerCase() : m[0]))
  ))];
  const avgTokens = messages.length
    ? (messages.reduce((s, m) => s + m.trim().split(/\s+/).filter(Boolean).length, 0) / messages.length).toFixed(1).replace('.', ',')
    : '0,0';
  return { userPronouns, selfPronouns, jargon, avgTokens };
}

const b = lintCopy(beforeSamples);
const a = lintCopy(afterSamples);

console.log('TRƯỚC KHI SỬA (4 câu mẫu)');
console.log(`  đại từ gọi người dùng (${b.userPronouns.length}): ${b.userPronouns.join(', ')}`);
console.log(`  đại từ tự xưng (${b.selfPronouns.length}): ${b.selfPronouns.join(', ')}`);
console.log(`  thuật ngữ kỹ thuật (${b.jargon.length}): ${b.jargon.join(', ')}`);
console.log(`  độ dài trung bình: ${b.avgTokens} tiếng mỗi câu`);
console.log('SAU KHI SỬA (4 câu mẫu)');
console.log(`  đại từ gọi người dùng (${a.userPronouns.length}): ${a.userPronouns.join(', ')}`);
console.log(`  đại từ tự xưng (${a.selfPronouns.length}): ${a.selfPronouns.join(', ')}`);
console.log(`  thuật ngữ kỹ thuật (${a.jargon.length}): ${a.jargon.length ? a.jargon.join(', ') : 'không có'}`);
console.log(`  độ dài trung bình: ${a.avgTokens} tiếng mỗi câu`);
