/** Cổng AI hỏng ⇒ 503 và một câu người thường đọc được, đúng thứ tiếng, không lộ câu gốc. Mọi lỗi 5xx khác vẫn bị che như cũ. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.LLM_GATEWAY_BASE_URL = 'http://cong-chinh.test/v1'; process.env.LLM_GATEWAY_API_KEY = 'sk-gia'; process.env.LLM_GATEWAY_API_KEY_GPT = 'sk-gia'; process.env.RAMBO_BAT = '0'; for (const k of ['GWAI_BASE_URL', 'GWAI_API_KEY', 'AGENT_GATEWAY_BASE_URL', 'AGENT_GATEWAY_API_KEY']) delete process.env[k];
process.env.DATABASE_URL = 'postgresql://x:x@127.0.0.1:1/khong_co'; process.env.LLM_DAILY_COST_HARD_USD = '0'; process.env.LLM_DAILY_COST_SOFT_USD = '0';
const { AppError, BadRequestError, errorHandler } = await import('./errorHandler.js'); const { CAU_AI_BAN, danhDauLoiCongAi, khungAiBan, laLoiCongAi } = await import('../services/llm/loiCongAi.js');

function chay(err: unknown, req: object = {}): { ma: number; than: Record<string, unknown> } {
  const ra = { ma: 0, than: {} as Record<string, unknown> }; const res = { status(n: number) { ra.ma = n; return this; }, json(b: Record<string, unknown>) { ra.than = b; return this; } };
  const cu = process.env.NODE_ENV; process.env.NODE_ENV = 'development'; try { errorHandler(err as never, { originalUrl: '/x', path: '/x', method: 'POST', headers: {}, ...req } as never, res as never, (() => {}) as never); } finally { process.env.NODE_ENV = cu; } return ra;
}
const KIN = /HTTP|sk-|openai_compat|gwai|modelapi|claude|gpt|timeout|fetch|test\/v1|Internal/i;

test('lời gọi thật qua cổng giả đang hỏng: CV và mọi việc dùng llmComplete đều ra 503 kèm câu đang bận', async () => {
  const goc = globalThis.fetch; const { llmComplete } = await import('../services/interview/llm/index.js'); const { cvLlmComplete } = await import('../services/cv/llm/index.js'); const { visionComplete } = await import('../services/docTools/vision.js');
  const { goiChamThi } = await import('../services/exam/aiChamCong.js'); const { goiAiCtWork } = await import('../services/work/aiCong.js'); const messages = [{ role: 'user' as const, content: 'h' }];
  const HONG: Array<[string, () => Promise<Response>]> = [['500', async () => new Response('{"error":{"message":"No available channel for model gpt-6-sol"}}', { status: 500 })], ['402', async () => new Response('insufficient_user_quota', { status: 402 })], ['đứt mạng', async () => { throw new TypeError('fetch failed http://cong-chinh.test/v1'); }]];
  const VIEC: Array<[string, () => Promise<unknown>]> = [
    ['cv', () => cvLlmComplete({ task: 'critique', system: 's', messages, maxTokens: 9, maxRetries: 0, userId: 1 } as never)], ['llmComplete', () => llmComplete({ step: 'generation', purpose: 'creator_script', system: 's', messages, userId: 1, maxRetries: 0 })],
    ['đọc ảnh', () => visionComplete({ system: 's', userText: 'chép', images: [{ data: 'AA', mediaType: 'image/png' }], maxRetries: 0 })], ['chấm thi', () => goiChamThi({ system: 's', messages, maxTokens: 9, userId: 1, maxRetries: 0 })], ['CT Work', () => goiAiCtWork({ system: 's', messages, maxTokens: 9, userId: 1, purpose: 'work_assistant', modelChon: null, maxRetries: 0 } as never)],
  ];
  try {
    for (const [kieu, f] of HONG) for (const [ten, viec] of VIEC) {
      globalThis.fetch = f as typeof fetch; const e = await viec().then(() => assert.fail(`${ten}: phải lỗi`), (x: unknown) => x); const ra = chay(e);
      assert.equal(ra.ma, 503, `${ten} ${kieu}: ${(e as Error).message}`); assert.equal(ra.than.message, CAU_AI_BAN.vi); assert.equal(ra.than.aiBan, true); assert.equal(ra.than.code, 'AI_DANG_BAN'); assert.doesNotMatch(JSON.stringify(ra.than), KIN, `${ten} ${kieu}`);
    }
  } finally { globalThis.fetch = goc; }
});
test('thứ tiếng theo thân yêu cầu, cookie của web, rồi Accept-Language của app', () => {
  const e = danhDauLoiCongAi(new Error('x HTTP 500')); const m = (req: object) => chay(e, req).than.message;
  assert.equal(m({ cookies: { locale: 'en' } }), CAU_AI_BAN.en); assert.equal(m({ cookies: { locale: 'vi' }, headers: { 'accept-language': 'en-US' } }), CAU_AI_BAN.vi); assert.equal(m({ headers: { 'accept-language': 'en-US,en' } }), CAU_AI_BAN.en); assert.equal(m({ body: { lang: 'vi' }, cookies: { locale: 'en' } }), CAU_AI_BAN.vi); assert.equal(m({}), CAU_AI_BAN.vi);
});
test('AppError báo cổng AI nghỉ: câu cố định, giữ mã cũ cho app rẽ nhánh', () => {
  for (const [ma, st] of [['WORK_AI_UNAVAILABLE', 503], ['CTL_HOI_AI_NGHI', 503], ['DU_AN_AI_LOI', 502], ['AI_ALL_PROVIDERS_FAILED', 503]] as const) { const r = chay(new AppError('All AI providers failed: groq HTTP 500 at http://noi-bo', st, ma)); assert.equal(r.ma, 503, ma); assert.equal(r.than.message, CAU_AI_BAN.vi); assert.equal(r.than.code, ma); assert.doesNotMatch(JSON.stringify(r.than), /groq|noi-bo/); }
});
test('KHÔNG nới cho lỗi khác: 5xx vẫn bị che, 4xx vẫn giữ câu, hết hạn mức và huỷ không thành đang bận', () => {
  for (const e of [new Error('connect ECONNREFUSED 10.0.0.5:5432'), new AppError('Máy chủ chưa cấu hình kho tệp', 503, 'STORAGE_UNAVAILABLE'), new AppError('PayOS chua duoc cau hinh', 503, 'PAYOS_NOT_CONFIGURED'), new AppError('x', 502, 'AI_BAD_OUTPUT'), new AppError('x', 502, 'WORK_AI_BAD_OUTPUT'), new AppError('x', 503)]) { const r = chay(e); assert.equal(r.than.message, 'Internal Server Error', e.message); assert.equal(r.than.aiBan, undefined); assert.equal(khungAiBan(e, {}), null); }
  const het = danhDauLoiCongAi(Object.assign(new Error('Đã chạm trần'), { statusCode: 429, code: 'BUDGET_EXCEEDED' })); assert.equal(laLoiCongAi(het), false); assert.deepEqual([chay(het).ma, chay(het).than.message], [429, 'Đã chạm trần']); assert.equal(chay(new BadRequestError('Tính năng AI đang tắt', 'AI_UNAVAILABLE')).ma, 400);
  for (const x of [null, undefined, 'chuỗi', 5, Object.freeze(new Error('x'))]) assert.equal(laLoiCongAi(danhDauLoiCongAi(x)), false);
});
