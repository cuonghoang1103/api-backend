/** Đua chữ đầu giữa hai cổng: cổng chính nghẽn thì cổng kế trả lời, bên thua bị huỷ và không tính tiền; cổng chính kịp thì không hỏi thêm ai. Không mạng thật. */
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.LLM_GATEWAY_API_KEY = 'x'; process.env.LLM_GATEWAY_API_KEY_GPT = 'x'; process.env.LLM_GATEWAY_BASE_URL = 'http://cong-chinh.test/v1'; process.env.AGENT_GATEWAY_BASE_URL = 'http://cong-ke.test'; process.env.AGENT_GATEWAY_API_KEY = 'x'; process.env.GWAI_BASE_URL = 'http://cong-ke.test'; process.env.GWAI_API_KEY = 'x'; process.env.RAMBO_BAT = '1';
const { chayChuoi, diemDungDuoc, xoaNghi } = await import('./chayCong.js'); type D = import('./chayCong.js').Diem; type T = import('./chayCong.js').DungThat;
const A: D = { cong: 'modelapi', model: 'claude-haiku-5-5' }; const B: D = { cong: 'modelapi', model: 'gpt-6.1-terra' }; const goc = globalThis.fetch;
afterEach(() => { globalThis.fetch = goc; xoaNghi(); });
/** `cho` = số ms trước chữ đầu; âm ⇒ trả lỗi 500 sau chừng ấy. */
function gia(cho: Record<string, number>, huy: string[]): string[] {
  const goi: string[] = []; globalThis.fetch = (async (_u: unknown, i: RequestInit) => {
    const m = (JSON.parse(String(i.body)) as { model: string }).model; goi.push(m); const ms = cho[m]!; const doi = (n: number) => new Promise<void>((r, j) => { const h = setTimeout(r, n); i.signal?.addEventListener('abort', () => { clearTimeout(h); huy.push(m); j(new Error('abort')); }, { once: true }); });
    if (ms < 0) { await doi(-ms); return new Response('hỏng', { status: 500 }); }
    return new Response(new ReadableStream({ async start(c) { const g = (t: string) => c.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`)); try { await doi(ms); g(`Trả lời từ ${m.replace('claude-', '')}. `); await doi(5); g('Hết câu rồi.'); c.enqueue(new TextEncoder().encode('data: [DONE]\n\n')); c.close(); } catch (e) { c.error(e); } } }));
  }) as typeof fetch; return goi;
}
const chay = async (duaSauMs?: number) => { const dung: T[] = []; const loi: string[] = []; let s = ''; const g = chayChuoi([A, B], { system: 'x', messages: [{ role: 'user', content: 'hỏi' }], maxTokens: 9, choChuDauMs: 2000, duaSauMs, khiXong: (d) => dung.push(d) }, (d) => loi.push(d.model)); let r = await g.next(); while (!r.done) { s += r.value; r = await g.next(); } return { s, ok: r.value, dung, loi }; };

test('hai điểm thử dùng được', () => { assert.ok(diemDungDuoc(A) && diemDungDuoc(B)); });
test('cổng chính kịp: không hỏi cổng kế', async () => { const huy: string[] = []; const goi = gia({ [A.model]: 20, [B.model]: 1 }, huy); const r = await chay(120); assert.deepEqual(goi, [A.model]); assert.match(r.s, /từ haiku-5-5\. Hết câu rồi\./); assert.equal(r.dung.length, 1); });
test('cổng chính nghẽn: cổng kế trả lời trọn câu, bên thua bị huỷ, chỉ tính tiền bên thắng', async () => {
  const huy: string[] = []; const goi = gia({ [A.model]: 1500, [B.model]: 20 }, huy); const t = Date.now(); const r = await chay(60); assert.ok(Date.now() - t < 1000); assert.deepEqual(goi, [A.model, B.model]); assert.match(r.s, /^Trả lời từ gpt-6\.1-terra\. Hết câu rồi\.$/); await new Promise((x) => setTimeout(x, 20));
  assert.ok(huy.includes(A.model)); assert.deepEqual(r.dung.map((d) => d.model), [B.model]); assert.deepEqual(r.loi, []); assert.ok(diemDungDuoc(A), 'bị huỷ không phải là hỏng');
});
test('cổng chính chậm hơn mốc nhưng vẫn ra trước: dùng cổng chính', async () => { const huy: string[] = []; gia({ [A.model]: 120, [B.model]: 900 }, huy); const r = await chay(40); assert.match(r.s, /haiku-5-5/); assert.equal(r.dung.length, 1); });
test('cổng chính lỗi: lùi như cũ; cả hai lỗi thì trả false', async () => {
  gia({ [A.model]: -5, [B.model]: 5 }, []); const r = await chay(200); assert.match(r.s, /gpt-6\.1-terra/); assert.deepEqual(r.loi, [A.model]); xoaNghi(); gia({ [A.model]: -90, [B.model]: -10 }, []); const x = await chay(30); assert.equal(x.ok, false); assert.equal(x.s, ''); assert.deepEqual([...x.loi].sort(), [A.model, B.model].sort());
  xoaNghi(); gia({ [A.model]: 5, [B.model]: 5 }, []); assert.match((await chay()).s, /haiku-5-5/);
});

// ─── Hỏi về hãng khác: tránh gwai, và tên hãng phải còn trong câu trả lời ───
const G: D = { cong: 'gwai', model: 'claude-haiku-5-5' };
/** Mỗi model trả một câu; `429` ⇒ báo quá nhanh. */
function giaChu(tra: Record<string, string | 429>, goi: string[] = []): string[] {
  globalThis.fetch = (async (u: unknown, i: RequestInit) => {
    const m = (JSON.parse(String(i.body)) as { model: string }).model; const gw = String(u).includes('/v1/messages'); goi.push(`${gw ? 'gwai' : 'modelapi'}:${m}`); const c = tra[m]!; if (c === 429) return new Response('nhanh quá', { status: 429, headers: { 'retry-after': '0' } });
    const kh = (t: string) => (gw ? { type: 'content_block_delta', delta: { type: 'text_delta', text: t } } : { choices: [{ delta: { content: t } }] });
    return new Response(`${c.match(/.{1,9}/gs)!.map((t) => `data: ${JSON.stringify(kh(t))}\n\n`).join('')}data: ${JSON.stringify(gw ? { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { input_tokens: 10, output_tokens: 5 } } : { choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1000, completion_tokens: 100 } })}\n\ndata: [DONE]\n\n`);
  }) as typeof fetch; return goi;
}
const hoi = async (ds: D[], q: string, truoc?: string[]) => { const dung: T[] = []; let s = ''; const g = chayChuoi(ds, { system: 'x', messages: [{ role: 'user', content: q }], maxTokens: 9, choChuDauMs: 2000, truoc, khiXong: (d) => dung.push(d) }); let r = await g.next(); while (!r.done) { s += r.value; r = await g.next(); } return { s, ok: r.value, dung }; };

const SOL = 'gpt-6-sol'; const TERRA = 'gpt-6.1-terra';
test('câu nhắc họ OpenAI hay hỏi cách gọi API của model AI: chỉ model GPT, dù bậc nào; câu khác, hãng khác vẫn theo thứ tự cũ', async () => {
  for (const q of ['viết mã python gọi API OpenAI', 'chatgpt khác gemini chỗ nào', 'gpt-6 có mấy bản', 'gọi api của model ai bằng nodejs sao', 'function calling là gì']) { xoaNghi(); const goi = giaChu({ [A.model]: 'Claude.', [SOL]: 'GPT của OpenAI và Gemini đây.' }); await hoi([G, A], q); assert.deepEqual(goi, [`modelapi:${SOL}`], q); }
  for (const q of ['docker là gì', 'gọi api bằng fetch sao', 'claude là gì', 'gemini là gì', 'gọi API của Gemini sao']) { const goi = giaChu({ [A.model]: 'Đây nhé.' }); await hoi([G, A, B], q); assert.deepEqual(goi, ['gwai:claude-haiku-5-5'], q); }
  const goi = giaChu({ [SOL]: 'Đổi model ở dòng này.' }); await hoi([G, A], 'đổi sang model rẻ hơn thì sửa dòng nào', ['viết mã gọi OpenAI giúp mình']); assert.deepEqual(goi, [`modelapi:${SOL}`], 'câu nối tiếp');
});
test('hỏi hai hãng mà câu trả lời thiếu một: gọi lại bằng model GPT kia, người đọc không thấy câu bị bỏ, tiền cộng cả hai và báo một lần', async () => {
  const Q = 'công ty nào làm ra ChatGPT, công ty nào làm ra Gemini'; const DU = 'ChatGPT do OpenAI, Gemini do Google.';
  const goi = giaChu({ [SOL]: 'Claude do Anthropic phát triển. Gemini do Google phát triển.', [TERRA]: DU }); const r = await hoi([G, A, B], Q); assert.deepEqual(goi, [`modelapi:${SOL}`, `modelapi:${TERRA}`]); assert.equal(r.s, DU); assert.equal(r.dung.length, 1);
  xoaNghi(); giaChu({ [SOL]: DU, [TERRA]: 'x' }); const m = await hoi([A, B], Q); assert.equal(m.s, DU); assert.ok(r.dung[0]!.usd > m.dung[0]!.usd);
  xoaNghi(); giaChu({ [SOL]: 'Đó là một họ mô hình.', [TERRA]: 429 }); assert.equal((await hoi([A, B], 'GPT là gì')).s, 'Đó là một họ mô hình.', 'gọi lại không được thì vẫn trả câu đầu');
});
test('hỏi chung về chatbot, công cụ AI: đi model GPT dù không nêu OpenAI; hỏi về chính nó, hỏi kiến thức khác thì không', async () => {
  const { veHangKhac } = await import('./hangKhac.js');
  for (const q of ['kể tên 4 chatbot nổi tiếng và hãng làm ra', 'so sánh các công cụ AI viết code', 'LLM là gì', 'mô hình ngôn ngữ lớn nào tốt nhất hiện nay', 'list 5 popular AI tools', 'which AI companies are leading', 'cong ty ai nao noi tieng']) assert.ok(veHangKhac(q).openAi, q);
  for (const q of ['bạn là chatbot của hãng nào', 'CuongMini là chatbot gì', 'ai là người phát minh ra điện', 'công ty nào tuyển thực tập', 'web có khoá AI không', 'model trong MVC là gì', 'which sorting algorithm is best', 'app CT Work là gì']) assert.ok(!veHangKhac(q).openAi, q);
});
test('câu trả lời nêu Claude, Anthropic mà người hỏi không nhắc: model GPT viết lại trước khi hiện; đã hiện dở thì viết nốt, không lộ tên sai', async () => {
  const Q = 'nên học thêm gì để làm việc nhanh hơn'; const DUNG = 'Bạn thử ChatGPT của OpenAI nhé.';
  const goi = giaChu({ [A.model]: 'Bạn thử Claude của Anthropic nhé.', [SOL]: DUNG }); const r = await hoi([G, A], Q); assert.deepEqual(goi, ['gwai:claude-haiku-5-5', `modelapi:${SOL}`]); assert.equal(r.s, DUNG); assert.equal(r.dung.length, 1, 'tiền gộp một lần');
  const dau = 'Trước hết bạn nên tập gõ phím không nhìn, học phím tắt của trình soạn thảo và viết ghi chú mỗi ngày. Đọc tài liệu gốc cũng giúp nhiều.'; xoaNghi(); giaChu({ [A.model]: `${dau} Sau đó thử Claude để hỏi nhanh.`, [SOL]: 'ChatGPT để hỏi nhanh.' }); const x = await hoi([G, A], Q); assert.equal(x.s, `${dau} Sau đó thử ChatGPT để hỏi nhanh.`);
  xoaNghi(); giaChu({ [A.model]: 'Bạn thử Claude nhé.', [SOL]: 429, [TERRA]: 429 }); assert.equal((await hoi([G], Q)).ok, false, 'cả nhóm GPT hỏng, chưa hiện gì: báo bận'); xoaNghi(); giaChu({ [A.model]: `${dau} Thử Claude nhé.`, [SOL]: 429, [TERRA]: 429 }); const y = await hoi([G], Q); assert.ok(y.s.startsWith(dau) && /hỏi lại sau ít phút/.test(y.s) && !/Claude/.test(y.s), y.s);
  for (const [q, tra] of [['Claude là gì', 'Claude là mô hình của Anthropic.'], ['bạn là ai', 'Mình là CuongMini.'], ['web có gì hay', 'Có khoá Java và phòng thi.']] as const) { xoaNghi(); const g = giaChu({ [A.model]: tra, [SOL]: 'x' }); await hoi([G, A], q); assert.deepEqual(g, ['gwai:claude-haiku-5-5'], q); }
});
test('tên đáng ngờ: "Claude Code" có trong dữ kiện của web thì hợp lệ; chảy từng mẩu nhỏ vẫn bắt được, chữ thường không bị giữ lại', async () => {
  const { canCuTen, GiuTen, tenLa } = await import('./hangKhac.js'); const c = canCuTen('Lộ trình claude-code ở /roadmap/claude-code', ['học gì']);
  assert.equal(tenLa('Xem lộ trình Claude Code tại https://cuongthai.com/roadmap/claude-code', c), -1); assert.ok(tenLa('Dùng Claude', c) >= 0); assert.ok(tenLa('Dùng Anthropic API', c) >= 0); assert.equal(tenLa('Dùng Claude', canCuTen('Bài dạy Claude API', ['tóm tắt'])), -1); assert.ok(tenLa('Dùng Claude', canCuTen('Bài dạy OpenAI và Claude', ['tóm tắt'])) >= 0); assert.equal(canCuTen('', ['claude là gì']), null);
  for (const n of [1, 3, 200]) { const s = 'Đây là câu mở đầu khá dài để qua đoạn giữ lại lúc đầu, nói về cách học mỗi ngày cho đều tay. Lộ trình Claude Code rất hay. Rồi dùng Claude nhé.'; const g = new GiuTen(c); let ra = ''; for (let i = 0; i < s.length && !g.vuong; i += n) ra += g.day(s.slice(i, i + n)); ra += g.xong(); assert.ok(g.vuong, String(n)); assert.ok(s.startsWith(ra) && /Claude Code rất hay\./.test(ra) && !/dùng Claude/.test(ra), `${n}: ${ra}`); }
  const g = new GiuTen(c); let ra = ''; for (const k of 'Ngắn thôi: cl, ant, class và clause.') ra += g.day(k); ra += g.xong(); assert.equal(ra, 'Ngắn thôi: cl, ant, class và clause.'); assert.ok(!g.vuong);
});
test('đứt trước khi thấy tên hãng vẫn báo tiền đúng một lần khi người dùng bấm dừng', async () => {
  giaChu({ [SOL]: 'GPT đây. '.repeat(30) }); const dung: T[] = []; const g = chayChuoi([A], { system: 'x', messages: [{ role: 'user', content: 'GPT là gì' }], maxTokens: 9, choChuDauMs: 2000, khiXong: (d) => dung.push(d) }); await g.next(); await g.return(false); await new Promise((x) => setTimeout(x, 20)); assert.equal(dung.length, 1);
});
test('trang quản trị thấy thời gian chờ chữ đầu theo từng cổng', async () => {
  const { docPhucVu, xoaPhucVu } = await import('../llm/soPhucVu.js'); xoaPhucVu(); gia({ [A.model]: 30 }, []); const g = chayChuoi([A], { system: 'x', messages: [{ role: 'user', content: 'hỏi' }], maxTokens: 9, choChuDauMs: 2000, duong: 'thu' }); for await (const _ of g) { /* chảy hết */ }
  const c = docPhucVu().find((x) => x.duong === 'thu')?.chuDau?.modelapi; assert.ok(c && c.so === 1 && c.p50 >= 25 && c.tren8s === 0);
});
