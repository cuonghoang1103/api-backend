/**
 * Lớp soát tên hãng phải chạy với LỜI DẶN THẬT của từng nơi (24/12/2026). Bản trước xanh với lời dặn rút gọn mà ngoài đời không bao giờ chạy: bản đồ web kèm mọi câu có
 * chữ "claude code" và địa chỉ khoá `thuc-tap-cung-claude`, nên tên Claude nào cũng thành hợp lệ. Cổng giả, không CSDL, không gọi model.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, afterEach, test } from 'node:test';

for (const k of Object.keys(process.env)) if (/GWAI|AGENT_GATEWAY|RAMBO|LLM_|OPENAI|ANTHROPIC|CUONGMINI|CHAT_FREE/.test(k)) delete process.env[k];
Object.assign(process.env, { STORAGE_SANDBOX: '1', JWT_SECRET: 'gia-gia-gia-gia-gia-gia-gia-gia-1234567890', DATABASE_URL: 'postgresql://x:x@127.0.0.1:1/khong_co', LLM_GATEWAY_API_KEY: 'x', LLM_GATEWAY_API_KEY_GPT: 'x', LLM_GATEWAY_BASE_URL: 'http://modelapi.test/v1', GWAI_BASE_URL: 'http://gwai.test', GWAI_API_KEY: 'x', LLM_DAILY_COST_HARD_USD: '0', LLM_DAILY_COST_SOFT_USD: '0' });
const { dungPromptLuot } = await import('../ai.service.js'); const { datSoLieu } = await import('../search/soLieuKhoa.js'); const { datKhoChuDe, dungKho } = await import('../search/khoaTheoChuDe.js'); const { datSoDem } = await import('../search/cauTrucWeb.js'); const { canCuTen, tenLa, veHangKhac } = await import('./hangKhac.js');
const { chayChuoi, xoaNghi } = await import('./chayCong.js'); const { diemCuaBac } = await import('./chuoiBac.js'); const { chayChatFree } = await import('../chatFree.js');

/** Địa chỉ và tên khoá thật trong kho; cây không có `content/` thì vẫn còn khoá có tên dính chữ claude. */
const THU = new URL('../../../content/courses/', import.meta.url); const KHOA = new Map([['thuc-tap-cung-claude', 'Internship with an AI Senior'], ['docker', 'Docker']]);
if (fs.existsSync(THU)) for (const f of fs.readdirSync(THU)) if (f.endsWith('.mjs') && !f.startsWith('_')) { const s = fs.readFileSync(new URL(f, THU), 'utf8'); const g = /\bslug: '([\w-]+)',\s*\n\s*title: '([^'\n]+)'/.exec(s); if (g) KHOA.set(g[1]!, g[2]!); }
datSoLieu([...KHOA].map(([slug, ten]) => ({ slug, ten, ma: null, ky: null, thuTu: 1, hocKy: null, soBai: 100, soChuong: 10, giay: 3600, thieuDo: false, soBaiVideo: 9, kieu: 'FREE', gia: 0, giaGiam: null, mienPhiToi: null, level: null, dangSoan: false })) as never);
datKhoChuDe(dungKho([...KHOA].map(([slug, khoa], i) => ({ slug, khoa, ma: null, chuong: 'Chương 1', baiId: i + 1, bai: `1.1 — Welcome to ${khoa}`, soan: true })) as never)); datSoDem({ codeLab: { bai: 10, bo: [], nhom: [] }, de: { tong: 5, mon: {} }, loTrinh: { nghe: [{ slug: 'devops', ten: 'DevOps' }], kyNang: [{ slug: 'claude-code', ten: 'Claude Code' }] }, baiViet: 1 } as never);
const nguon = { khoaHoc: async () => [...KHOA].map(([slug, title]) => ({ slug, title, level: null })), goiPro: async () => [] };
const goc = globalThis.fetch; afterEach(() => { globalThis.fetch = goc; xoaNghi(); }); after(async () => { datSoLieu(null); datKhoChuDe(null); datSoDem(null); const { prisma } = await import('../../config/database.js'); await prisma.$disconnect().catch(() => {}); });
/** Model Claude ở cổng nào cũng trả `sai`, model GPT trả `dung`. */
function cong(sai: string, dung: string): string[] {
  const goi: string[] = []; globalThis.fetch = (async (u: unknown, i: RequestInit) => {
    const m = (JSON.parse(String(i.body)) as { model: string }).model; goi.push(m); const gw = String(u).includes('/v1/messages'); const c = m.startsWith('claude-') ? sai : dung; const k = (t: string) => (gw ? { type: 'content_block_delta', delta: { type: 'text_delta', text: t } } : { choices: [{ delta: { content: t } }] });
    return new Response(`${c.match(/[\s\S]{1,7}/g)!.map((t) => `data: ${JSON.stringify(k(t))}\n\n`).join('')}data: ${JSON.stringify(gw ? { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { input_tokens: 1, output_tokens: 1 } } : { choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1 } })}\n\ndata: [DONE]\n\n`, { headers: { 'content-type': gw ? 'text/event-stream' : 'text/event-stream' } });
  }) as typeof fetch; return goi;
}
const gom = async (g: AsyncGenerator<string, unknown, unknown>) => { let s = ''; for await (const t of g) s += t; return s; };
/** Câu không nhắc hãng nào, cũng không thuộc loại đi thẳng GPT: chỉ lớp soát câu trả lời mới bắt được. */
const CAU = ['nên học thêm gì để làm việc nhanh hơn', 'viết giúp mình lời chào khách hàng', 'có cách nào tóm tắt tài liệu dài không', 'mình muốn đi devops thì bắt đầu từ đâu', 'docker volume là gì', 'học git ở đâu', 'web có những khoá nào', 'recommend a way to study faster'];

test('lời dặn thật của khung chat (thường, kỹ, gọi thoại, app iOS): có chữ claude trong mục lục mà tên Claude trần vẫn bị bắt', async () => {
  let coChu = 0; for (const message of CAU) for (const [ten, c, o] of [['thường', {}, {}], ['kỹ', {}, { deep: true }], ['iOS', { appIos: true }, {}], ['thoại', { voice: true }, {}]] as const) {
    const s = await dungPromptLuot({ message, ...c } as never, { nguon, ...o } as never); if (/claude/i.test(s)) coChu++; assert.ok(!veHangKhac(message).openAi, message); const canCu = canCuTen(s, [message]);
    for (const t of ['Bạn thử Claude nhé', 'Claude Image vẽ đẹp nhất', 'do Anthropic làm ra', 'Dùng claude-4o-mini']) assert.ok(tenLa(t, canCu) >= 0, `${ten} | ${message} | ${t}`);
  }
  assert.ok(coChu >= CAU.length * 2, `lời dặn thật phải có chữ claude thì phép thử mới có nghĩa: ${coChu}`);
});
test('bốn bậc chat chạy trọn đường với lời dặn thật: tên sai không tới tay người đọc', async () => {
  for (const message of CAU.slice(0, 4)) {
    const system = await dungPromptLuot({ message } as never, { nguon } as never); assert.match(system, /claude code/i); assert.match(system, /thuc-tap-cung-claude/); const messages = [{ role: 'user' as const, content: message }];
    for (const bac of ['cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max', null] as const) { xoaNghi(); const goi = cong('Bạn thử Claude của Anthropic nhé.', 'Bạn thử ChatGPT của OpenAI nhé.'); const s = await gom(bac ? chayChuoi(diemCuaBac(bac), { system, messages, maxTokens: 100, choChuDauMs: 2000 }) : chayChatFree(system, messages)); assert.equal(s, 'Bạn thử ChatGPT của OpenAI nhé.', `${bac} ${message}`); assert.equal(goi.at(-1), 'gpt-6-sol'); assert.equal(goi.length, 2); }
  }
});
test('gia sư phòng thi, gia sư bài, phòng lab: lời dặn thật cũng không che lớp soát; đề hay bài tự nêu Claude thì tên đó hợp lệ', async () => {
  const E = await import('../examTutor.service.js'); const { prisma } = await import('../../config/database.js'); const p = prisma as any; const cu = [p.courseLesson?.findUnique, p.lesson?.findUnique]; void cu;
  const de = (prompt: string) => E.buildTutorCall({ userId: 1, questionId: 1, attemptId: 1, mode: 'free_qa', question: 'giải thích thêm' } as never, { courseLabel: 'SWE201c', question: { id: 1, kind: 'MCQ', sortOrder: 0, prompt, options: [{ text: 'A' }, { text: 'B' }], correctIndexes: [0], explanation: null } } as never);
  const noi = (m: Array<{ role: string; content: unknown }>) => m.filter((x) => x.role === 'user').map((x) => String(x.content));
  { const c = de('Which model is iterative?'); assert.ok(c.system.length > 500); assert.ok(tenLa('Hỏi Claude xem', canCuTen(c.system, noi(c.messages))) >= 0); const d = de('Which company makes Claude?'); assert.equal(tenLa('Claude là sản phẩm của Anthropic', canCuTen(d.system, noi(d.messages))), -1); }
  const T = await import('../courseTutor.service.js'); const bai = (content: string) => T.buildTutorCall(1, { userId: 1, question: 'cho ví dụ' } as never, { lesson: { id: 1, title: 'Prompt', lessonType: 'TEXT', content, details: null, section: { course: { title: 'AI', courseCode: null } } }, english: false, moDapAn: true, khung: null } as never);
  { const c = await bai('<p>Viết lời nhắc rõ ràng.</p>'); assert.ok(c.system.length > 500); assert.ok(tenLa('Hỏi Claude xem', canCuTen(c.system, noi(c.messages))) >= 0); const d = await bai('<p>Claude API nhận tối đa một triệu token.</p>'); assert.equal(tenLa('Claude nhận nhiều token', canCuTen(d.system, noi(d.messages))), -1); }
  const { heThong, NGAN_HANG_VAN_DAP } = await import('../labRoom/quyTacThay.js');
  { const s = heThong(NGAN_HANG_VAN_DAP, 'THE ASSIGNMENT THIS CONVERSATION IS ABOUT:\nViết lớp Manager quản lý sinh viên.'); assert.ok(s.length > 500); assert.ok(tenLa('Hỏi Claude xem', canCuTen(s, ['cái này viết ở đâu'])) >= 0); }
});
test('căn cứ: địa chỉ trang, mục lục, cụm Claude Code không làm tên trần thành hợp lệ; đoạn tìm riêng nêu tên thì hợp lệ', () => {
  const MUC = '\n## BẢN ĐỒ WEB cuongthai.com\n/ai-templates tìm skill cho claude code · thuc-tap-cung-claude 100/10 · Claude\n'; const c = (s: string, h = 'học gì') => canCuTen(s, [h]);
  for (const s of [MUC, 'Xem https://cuongthai.com/courses/thuc-tap-cung-claude', 'Lộ trình Claude Code: /roadmap/claude-code', `${MUC}\n## Đoạn tìm được\nBài về OpenAI và Claude`]) assert.ok(tenLa('Thử Claude nhé', c(s)) >= 0, s);
  assert.equal(tenLa('Nối Claude vào CT Work', c(`${MUC}\n## Đoạn tìm được\nThêm agent, nối Claude qua MCP.`)), -1); assert.equal(tenLa('Lộ trình Claude Code', c(`${MUC}\n## Đoạn tìm được\nLộ trình Claude Code`)), -1); assert.ok(tenLa('Lộ trình Claude Code', c(MUC)) >= 0, 'chỉ có trong mục lục thì để GPT viết, GPT không đổi tên');
  assert.ok(tenLa('Claude Image đẹp nhất', c('\n## Đoạn tìm được\nClaude là trợ lý')) >= 0, 'tên ghép không có thật');
  for (const h of ['Claude là gì', 'so sánh Claude/Cursor', 'cài claude code', 'claude-fable-5 giá bao nhiêu']) assert.equal(canCuTen(MUC, [h]), null, h); assert.notEqual(canCuTen(MUC, ['mở /courses/thuc-tap-cung-claude giúp mình']), null);
});
test('"ai nào", "con ai nào", AI vẽ tranh: đi thẳng model GPT; "ai" là người thì không', () => {
  for (const q of ['ai nào vẽ tranh đẹp nhất', 'con ai nào viết code giỏi', 'con ai nào miễn phí', 'nên dùng ai vẽ tranh nào', 'AI tạo ảnh nào tốt nhất', 'loại ai nào dịch hay']) assert.ok(veHangKhac(q).openAi, q);
  for (const q of ['ai làm ra web này', 'ai là giảng viên', 'ai dạy khoá docker', 'hỏi ai khi mất mạng']) assert.ok(!veHangKhac(q).openAi, q);
});
