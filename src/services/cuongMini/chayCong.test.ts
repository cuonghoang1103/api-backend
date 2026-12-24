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
