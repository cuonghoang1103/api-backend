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
    return new Response(new ReadableStream({ async start(c) { const g = (t: string) => c.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`)); try { await doi(ms); g(`Trả lời từ ${m}. `); await doi(5); g('Hết câu rồi.'); c.enqueue(new TextEncoder().encode('data: [DONE]\n\n')); c.close(); } catch (e) { c.error(e); } } }));
  }) as typeof fetch; return goi;
}
const chay = async (duaSauMs?: number) => { const dung: T[] = []; const loi: string[] = []; let s = ''; const g = chayChuoi([A, B], { system: 'x', messages: [{ role: 'user', content: 'hỏi' }], maxTokens: 9, choChuDauMs: 2000, duaSauMs, khiXong: (d) => dung.push(d) }, (d) => loi.push(d.model)); let r = await g.next(); while (!r.done) { s += r.value; r = await g.next(); } return { s, ok: r.value, dung, loi }; };

test('hai điểm thử dùng được', () => { assert.ok(diemDungDuoc(A) && diemDungDuoc(B)); });
test('cổng chính kịp: không hỏi cổng kế', async () => { const huy: string[] = []; const goi = gia({ [A.model]: 20, [B.model]: 1 }, huy); const r = await chay(120); assert.deepEqual(goi, [A.model]); assert.match(r.s, /từ claude-haiku-5-5\. Hết câu rồi\./); assert.equal(r.dung.length, 1); });
test('cổng chính nghẽn: cổng kế trả lời trọn câu, bên thua bị huỷ, chỉ tính tiền bên thắng', async () => {
  const huy: string[] = []; const goi = gia({ [A.model]: 1500, [B.model]: 20 }, huy); const t = Date.now(); const r = await chay(60); assert.ok(Date.now() - t < 1000); assert.deepEqual(goi, [A.model, B.model]); assert.match(r.s, /^Trả lời từ gpt-6\.1-terra\. Hết câu rồi\.$/); await new Promise((x) => setTimeout(x, 20));
  assert.ok(huy.includes(A.model)); assert.deepEqual(r.dung.map((d) => d.model), [B.model]); assert.deepEqual(r.loi, []); assert.ok(diemDungDuoc(A), 'bị huỷ không phải là hỏng');
});
test('cổng chính chậm hơn mốc nhưng vẫn ra trước: dùng cổng chính', async () => { const huy: string[] = []; gia({ [A.model]: 120, [B.model]: 900 }, huy); const r = await chay(40); assert.match(r.s, /claude-haiku-5-5/); assert.equal(r.dung.length, 1); });
test('cổng chính lỗi: lùi như cũ; cả hai lỗi thì trả false', async () => {
  gia({ [A.model]: -5, [B.model]: 5 }, []); const r = await chay(200); assert.match(r.s, /gpt-6\.1-terra/); assert.deepEqual(r.loi, [A.model]); xoaNghi(); gia({ [A.model]: -90, [B.model]: -10 }, []); const x = await chay(30); assert.equal(x.ok, false); assert.equal(x.s, ''); assert.deepEqual([...x.loi].sort(), [A.model, B.model].sort());
  xoaNghi(); gia({ [A.model]: 5, [B.model]: 5 }, []); assert.match((await chay()).s, /claude-haiku-5-5/);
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
test('đứt trước khi thấy tên hãng vẫn báo tiền đúng một lần khi người dùng bấm dừng', async () => {
  giaChu({ [SOL]: 'GPT đây. '.repeat(30) }); const dung: T[] = []; const g = chayChuoi([A], { system: 'x', messages: [{ role: 'user', content: 'GPT là gì' }], maxTokens: 9, choChuDauMs: 2000, khiXong: (d) => dung.push(d) }); await g.next(); await g.return(false); await new Promise((x) => setTimeout(x, 20)); assert.equal(dung.length, 1);
});
test('trang quản trị thấy thời gian chờ chữ đầu theo từng cổng', async () => {
  const { docPhucVu, xoaPhucVu } = await import('../llm/soPhucVu.js'); xoaPhucVu(); gia({ [A.model]: 30 }, []); const g = chayChuoi([A], { system: 'x', messages: [{ role: 'user', content: 'hỏi' }], maxTokens: 9, choChuDauMs: 2000, duong: 'thu' }); for await (const _ of g) { /* chảy hết */ }
  const c = docPhucVu().find((x) => x.duong === 'thu')?.chuDau?.modelapi; assert.ok(c && c.so === 1 && c.p50 >= 25 && c.tren8s === 0);
});
