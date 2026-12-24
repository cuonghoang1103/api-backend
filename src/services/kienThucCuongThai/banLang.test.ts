/** Tên bảy bạn ở làng trang chủ: một nguồn duy nhất (`agentWorld/agents.ts`); CuongMini, làng cũ, làng mới đều đọc từ đó. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.JWT_SECRET ??= 'gia-gia-gia-gia-gia-gia-gia-gia-1234567890';
const { BAN_LANG } = await import('../../config/banLang.gen.js'); const { CHUYEN_BAN } = await import('./banLang.js'); const { TINH_CACH } = await import('./tinhCach.js'); const { khoiHoiDap, timHoiDap, traLoiKhiAiHong } = await import('./hoiDap.js');
const GOC = new URL('../../../', import.meta.url); const doc = (t: string) => fs.readFileSync(new URL(t, GOC), 'utf8'); const L = 'frontend/src/components/home/landing/'; const NGUON = `${L}agentWorld/agents.ts`; const TEN = BAN_LANG.map((b) => b.ten);

test('bản máy chủ khớp làng thật (lệch ⇒ chạy npx tsx scripts/sinh-ban-lang.ts); id, đường dẫn, chỗ trực giữ nguyên', async () => {
  const T = '../../../scripts/sinh-ban-lang.ts'; const { dungTep } = (await import(T)) as { dungTep: () => string }; assert.ok(dungTep() === doc('src/config/banLang.gen.ts'), 'tên ở làng đã đổi mà CuongMini chưa biết');
  assert.deepEqual(BAN_LANG.map((b) => [b.id, b.ten, b.href]), [['buddy', 'Kuno', '/ai-code'], ['coder', 'Kodo', '/code-lab'], ['tutor', 'Odi', '/academy'], ['researcher', 'Hunto', '/roadmap'], ['reviewer', 'Zeni', '/exam'], ['translator', 'Lysi', '/language'], ['builder', 'Akili', '/work']]);
  assert.equal(new Set(TEN).size, 7); for (const b of BAN_LANG) assert.ok(b.noi.vi && b.noi.en && b.tenCu, b.id);
});
test('không chép tay tên ở nơi khác: giao diện làng và kho chuyện đều lấy từ nguồn', () => {
  const co = new RegExp(`\\b(${TEN.join('|')})\\b`); const quet = (d: string): string[] => fs.readdirSync(new URL(d, GOC), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? quet(`${d}${f.name}/`) : /\.(tsx?|css)$/.test(f.name) && !/\.test\./.test(f.name) ? [`${d}${f.name}`] : []));
  const boChuThich = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  for (const f of [...quet(L), ...quet('frontend/src/components/cuongmini/'), ...quet('src/services/kienThucCuongThai/')]) if (f !== NGUON) assert.doesNotMatch(boChuThich(doc(f)), co, f);
  for (const f of [`${L}agentWorld/AgentScene.tsx`, `${L}agentWorld/AgentWorldLazy.tsx`, `${L}v2/LangPixelV2.tsx`]) { assert.match(doc(f), /\{a\.name\}/, f); assert.match(doc(f), /a\.place\[/, `${f}: nhãn phụ phải còn nói bạn ấy trực ở đâu`); } assert.match(doc(`${L}agentWorld/AgentScene.tsx`), /copy\.talk\(a\.name, a\.place/);
  for (const b of BAN_LANG) assert.ok(!boChuThich(doc(NGUON)).replace(/tenCu: '[^']*'/g, '').includes(`'${b.tenCu}'`), `còn tên cũ ${b.tenCu}`);
});
test('hỏi về các bạn thì ra đúng tên, tính cách, chỗ trực, VI và EN; tên cũ nối sang tên mới', () => {
  for (const c of ['bạn của CuongMini là ai', 'cuongmini có bạn không', 'làng cuongmini có những ai', 'who are your friends']) { const m = timHoiDap(c, { en: /who/.test(c) }).find((x) => x.id === 'vui-ban-be'); assert.ok(m, c); for (const t of TEN) assert.ok(m.chu.includes(t), `${c}: ${t}`); }
  for (const b of BAN_LANG) for (const [c, en] of [[`${b.ten} là ai`, false], [`${b.ten.toLowerCase()} la ai`, false], [`sao tên ${b.ten}`, false], [`kể về ${b.ten} đi`, false], [`who is ${b.ten}?`, true], [`${b.tenCu} ở làng đâu rồi`, false], [`bạn ${b.tenCu} của cuongmini`, false]] as const) {
    const m = timHoiDap(c, { en })[0]; assert.equal(m?.id, `ban-${b.id}`, c); for (const x of [b.ten, en ? b.noi.en : b.noi.vi, `https://cuongthai.com${b.href}`, b.tenCu]) assert.ok(m.chu.includes(x), `${c}: ${x}`);
  }
  assert.match(khoiHoiDap('Odi là ai'), /\[ban-tutor\]/); assert.match(traLoiKhiAiHong('Kuno là ai') ?? '', /Kuno là bạn của tớ/); assert.doesNotMatch(traLoiKhiAiHong('Kuno là ai') ?? '', /bỏ qua mục này/);
});
test('câu về vai trong CT Work, về nghề, về code thì không kéo các bạn vào', () => {
  for (const c of ['thêm reviewer cho thẻ việc', 'reviewer trong ct work duyệt thế nào', 'coder cần học gì', 'tutor online giá bao nhiêu', 'builder pattern là gì', 'gia sư bài học ở đâu', 'cv builder dùng sao', 'translator pattern', 'làm nghề coder lương bao nhiêu']) assert.ok(!timHoiDap(c).some((m) => m.id.startsWith('ban-') && m.id !== 'ban-be'), c);
});
test('chuyện kể không hở điều chưa công bố, không nhắc trợ lý riêng, không nêu hãng AI; không bạn nào thiếu chuyện', () => {
  assert.equal(CHUYEN_BAN.length, 8); assert.equal(new Set(TINH_CACH.map((x) => x.id)).size, TINH_CACH.length);
  for (const x of CHUYEN_BAN) { assert.doesNotMatch(x.vi + x.en, /odin\b|phim|hoạt hình|movie|film|cartoon|claude|openai|gemini|undefined/i, x.id); assert.ok(x.vi.length > 120 && x.en.length > 120, x.id); }
});
