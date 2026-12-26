// chay/2-voice-jargon-lint-en.mjs — audit Vietnamese UI copy for mixed pronouns and tech jargon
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
    ? (messages.reduce((s, m) => s + m.trim().split(/\s+/).filter(Boolean).length, 0) / messages.length).toFixed(1)
    : '0.0';
  return { userPronouns, selfPronouns, jargon, avgTokens };
}

const b = lintCopy(beforeSamples);
const a = lintCopy(afterSamples);

console.log('BEFORE (4 sample messages)');
console.log(`  user pronouns (${b.userPronouns.length}): ${b.userPronouns.join(', ')}`);
console.log(`  self pronouns (${b.selfPronouns.length}): ${b.selfPronouns.join(', ')}`);
console.log(`  tech jargon   (${b.jargon.length}): ${b.jargon.join(', ')}`);
console.log(`  avg tokens/msg:    ${b.avgTokens}`);
console.log('AFTER (4 sample messages)');
console.log(`  user pronouns (${a.userPronouns.length}): ${a.userPronouns.join(', ')}`);
console.log(`  self pronouns (${a.selfPronouns.length}): ${a.selfPronouns.join(', ')}`);
console.log(`  tech jargon   (${a.jargon.length}): ${a.jargon.length ? a.jargon.join(', ') : 'none'}`);
console.log(`  avg tokens/msg:    ${a.avgTokens}`);
