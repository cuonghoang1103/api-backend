/**
 * GWAI HỎNG THÌ KHÔNG AI THẤY LỖI (24/12/2026). Hai cổng giả trên máy: gwai hỏng theo đủ kiểu, modelapi sống.
 * Đi qua đúng hàm mà từng tính năng gọi. Không CSDL, không gọi cổng thật.
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';

for (const k of Object.keys(process.env)) if (/GWAI|AGENT_GATEWAY|RAMBO|LLM_|OPENAI|ANTHROPIC|CUONGMINI|CTWORK|LONG_TIENG|EXAM_/.test(k)) delete process.env[k];
Object.assign(process.env, {
  DATABASE_URL: 'postgresql://x:x@127.0.0.1:1/khong_co', JWT_SECRET: process.env.JWT_SECRET || 'gia-gia-gia-gia-gia-gia-gia-gia-gia', STORAGE_SANDBOX: '1', LOG_LEVEL: 'error',
  LLM_DAILY_COST_HARD_USD: '0', LLM_DAILY_COST_SOFT_USD: '0', WORK_AI_CHINH_HANG_USD_NGAY: '0', EXAM_CHINH_HANG_USD_NGAY: '0', LONG_TIENG_CHINH_HANG_USD_NGAY: '0', EXAM_RAMBO: '1', LLM_GATEWAY_GROUP: 'claude',
});

type Kieu = 'song' | '401' | '402' | '403' | '403-tien' | '404' | '410' | '429' | '429-tien' | '500' | 'rong' | 'cau-loi' | 'loi-trong-luong' | 'dut' | 'treo';
/** Mọi kiểu hỏng trước khi có câu trả lời. */
const HONG: Kieu[] = ['401', '402', '403', '403-tien', '404', '410', '429', '429-tien', '500', 'rong', 'cau-loi', 'loi-trong-luong', 'dut'];
let kieu: Kieu = 'song'; let claudeMa: '200' | '429' = '200'; let gwaiGay = false; let gwaiTool: string | null = null; let maHong: 0 | 402 | 429 | 500 = 0; let maTreo = false; let modelHong: string[] = [];
/** Đo 24/12/2026: cổng này không bán model ấy, gọi là 503 mãi mãi. Chép tay, không lấy từ mã đang thử. */
const KHONG_BAN = ['claude-sonnet-5-5', 'claude-haiku-4-5', 'claude-fable-5-1'];
const goi: Array<{ cong: 'gwai' | 'modelapi'; model: string }> = [];
const THUA = 'TỪ MODELAPI, trả lời đủ câu'; let chuModelapi = THUA; let chuGwai = 'TỪ GWAI, trả lời đủ câu';
const CAU_LOI = 'Insufficient balance, please top up your account.';
const doc = (req: http.IncomingMessage) => new Promise<any>((r) => { let s = ''; req.on('data', (c) => { s += c; }); req.on('end', () => r(JSON.parse(s || '{}'))); });

const gw = http.createServer(async (req, res) => {
  const b = await doc(req); if (b.max_tokens === 1) { res.writeHead(503).end(); return; } // mũi dò
  goi.push({ cong: 'gwai', model: b.model });
  const loi = (ma: number, message: string) => { res.writeHead(ma, { 'content-type': 'application/json' }); res.end(JSON.stringify({ type: 'error', error: { type: 'x', message } })); };
  if (kieu === 'treo') return;
  if (kieu === 'dut') { req.socket.destroy(); return; }
  if (kieu === '403-tien') return loi(403, 'user quota is not enough: insufficient_user_quota');
  if (kieu === '429-tien') return loi(429, 'insufficient_quota');
  if (/^\d+$/.test(kieu)) return loi(Number(kieu), kieu === '410' ? 'Key Expired' : 'access denied');
  const chu = kieu === 'rong' ? '' : kieu === 'cau-loi' ? CAU_LOI : chuGwai;
  if (!b.stream) {
    if (kieu === 'loi-trong-luong') return loi(500, 'overloaded');
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ content: chu ? [{ type: 'text', text: chu }] : [], stop_reason: 'end_turn', usage: { input_tokens: 9, output_tokens: 9 } })); return;
  }
  res.writeHead(200, { 'content-type': 'text/event-stream' }); const g = (o: unknown) => res.write(`event: x\ndata: ${JSON.stringify(o)}\n\n`);
  g({ type: 'message_start', message: { usage: { input_tokens: 9 } } });
  if (kieu === 'loi-trong-luong') { g({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }); res.end(); return; }
  g({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
  if (gwaiTool) { const q = gwaiTool; gwaiTool = null; g({ type: 'content_block_start', index: 1, content_block: { type: 'tool_use', id: 't1', name: 'tim_web', input: {} } }); g({ type: 'content_block_delta', index: 1, delta: { type: 'input_json_delta', partial_json: JSON.stringify({ q }) } }); g({ type: 'content_block_stop', index: 1 }); g({ type: 'message_delta', delta: { stop_reason: 'tool_use' }, usage: { output_tokens: 9 } }); g({ type: 'message_stop' }); res.end(); return; }
  for (const m of chu.match(/[\s\S]{1,9}/g) ?? []) g({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: m } });
  if (gwaiGay) { setTimeout(() => res.socket?.destroy(), 20); return; }
  g({ type: 'content_block_stop', index: 0 }); g({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 9 } }); g({ type: 'message_stop' }); res.end();
});
const ma = http.createServer(async (req, res) => {
  const b = await doc(req); goi.push({ cong: 'modelapi', model: b.model });
  if (KHONG_BAN.includes(b.model)) { res.writeHead(503).end(JSON.stringify({ error: { code: 'model_not_found', message: `No available channel for model ${b.model} under group claude (distributor)` } })); return; }
  if (modelHong.includes(b.model)) { res.writeHead(500).end('{"error":{"message":"hong"}}'); return; }
  if (maTreo) return; if (maHong) { res.writeHead(maHong).end('{"error":{"message":"hong"}}'); return; }
  if (String(b.model).startsWith('claude') && claudeMa === '429') { res.writeHead(429).end('{}'); return; }
  const usage = { prompt_tokens: 9, completion_tokens: 9 };
  if (!b.stream) { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ choices: [{ message: { content: chuModelapi }, finish_reason: 'stop' }], usage })); return; }
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: chuModelapi } }] })}\n\n`); res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }], usage })}\n\n`); res.end('data: [DONE]\n\n');
});

let G: typeof import('./gateway.js'); let P: typeof import('./soPhucVu.js'); let C: typeof import('../cuongMini/chayCong.js');
const nguon = () => goi.map((g) => g.cong);
/** Mỗi kiểu hỏng một lượt mới tinh, cầu dao đóng. */
const thuHet = async (f: () => Promise<string>, ds = HONG, mong = THUA) => {
  for (const k of ds) {
    kieu = k; goi.length = 0; G.baoRamboOk(); C.xoaNghi();
    const s = await f().catch((e: unknown) => { throw new Error(`gwai ${k}: người dùng thấy lỗi "${(e as Error).message}"`); });
    assert.equal(s, mong, `gwai ${k}`); assert.ok(nguon().includes('gwai'), `${k}: không hề thử gwai`); assert.equal(goi.at(-1)!.cong, 'modelapi', k);
  }
};

before(async () => {
  await Promise.all([gw, ma].map((s) => new Promise<void>((r) => { s.listen(0, '127.0.0.1', () => r()); }))); const d = (s: http.Server) => `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  Object.assign(process.env, { GWAI_BASE_URL: d(gw), GWAI_API_KEY: 'sk-gwai-gia', LLM_GATEWAY_BASE_URL: `${d(ma)}/v1`, LLM_GATEWAY_API_KEY: 'sk-gia', LLM_GATEWAY_API_KEY_GPT: 'sk-gia' });
  G = await import('./gateway.js'); P = await import('./soPhucVu.js'); C = await import('../cuongMini/chayCong.js');
});
after(async () => { gw.close(); ma.close(); gw.closeAllConnections(); ma.closeAllConnections(); G.baoRamboOk(); const { prisma } = await import('../../config/database.js'); await prisma.$disconnect().catch(() => {}); setTimeout(() => process.exit(), 200).unref(); });
beforeEach(() => { kieu = 'song'; claudeMa = '200'; gwaiGay = false; gwaiTool = null; maHong = 0; maTreo = false; modelHong = []; chuModelapi = THUA; goi.length = 0; G.baoRamboOk(); C.xoaNghi(); P.xoaPhucVu(); });

const gom = async (g: AsyncGenerator<string, unknown, unknown>) => { let s = ''; for await (const t of g) s += t; return s; };

describe('gwai hỏng ⇒ modelapi trả lời trong cùng lượt', () => {
  it('kiểm bộ kiểm: gwai sống thì chính gwai trả lời', async () => {
    const { llmComplete } = await import('../interview/llm/index.js');
    const r = await llmComplete({ step: 'interview', purpose: 'course_tutor', system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1 });
    assert.match(r.text, /GWAI/); assert.deepEqual(nguon(), ['gwai']);
  });
  it('khung chat Pro, Pro 2, Max', async () => {
    const { diemCuaBac } = await import('../cuongMini/chuoiBac.js');
    for (const bac of ['cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max'] as const) await thuHet(() => gom(C.chayChuoi(diemCuaBac(bac), { system: 's', messages: [{ role: 'user', content: 'h' }], maxTokens: 100, choChuDauMs: 3000, duong: `chat:${bac}` })));
  });
  it('CuongMini 3.11 khi model đầu bị 429', async () => {
    const { chayChatFree } = await import('../chatFree.js'); claudeMa = '429'; await thuHet(() => gom(chayChatFree('s', [{ role: 'user', content: 'h' }])));
  });
  it('gia sư bài học, cả ba bậc', async () => {
    const { chayTheoBac } = await import('../courseTutor.bac.js');
    for (const bac of ['cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max'] as const) await thuHet(async () => { const r = await chayTheoBac(bac, { system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1, cauHoi: 'h' }); assert.equal(r.bac, bac, 'không được hạ bậc'); return r.text; });
  });
  it('MỌI việc đi gwai qua llmComplete (gia sư cũ, phòng lab, Code Lab, phỏng vấn, tư vấn…), chảy chữ và không chảy chữ', async () => {
    const { llmComplete } = await import('../interview/llm/index.js'); const ds = G.LLM_PURPOSES.filter((p) => G.viecDiRambo(p));
    for (const p of ['course_tutor', 'lab_room', 'exam_tutor', 'codelab_coach', 'exam_grade', 'work_assistant', 'finance_advisor'] as const) assert.ok(ds.includes(p), p);
    for (const purpose of ds) for (const chay of [false, true]) await thuHet(async () => {
      let s = ''; const r = await llmComplete({ step: 'interview', purpose, system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1, maxRetries: 0, ...(chay ? { onToken: (t: string) => { s += t; } } : {}) });
      if (chay) assert.equal(s, r.text, `${purpose}: chữ chảy ra khác câu cuối`); return r.text;
    }, purpose === 'lab_room' || purpose === 'course_tutor' ? HONG : ['402', '403', 'cau-loi']);
  });
  it('cổng treo, không trả gì: hết hạn chờ là sang modelapi, không thử lại cổng đang treo', async () => {
    const { diemCuaBac } = await import('../cuongMini/chuoiBac.js'); const { llmComplete } = await import('../interview/llm/index.js'); const { goiAiCtWork } = await import('../work/aiCong.js'); const { goiChamThi } = await import('../exam/aiChamCong.js'); const { callTutor } = await import('../examTutor.service.js');
    const messages = [{ role: 'user' as const, content: 'h' }];
    await thuHet(() => gom(C.chayChuoi(diemCuaBac('cuongmini-max').map((d) => ({ ...d, choChuDauMs: 250 })), { system: 's', messages, maxTokens: 100, choChuDauMs: 250 })), ['treo']);
    await thuHet(async () => (await llmComplete({ step: 'interview', purpose: 'lab_room', system: 's', messages, userId: 1, timeoutMs: 250, maxRetries: 0 })).text, ['treo']); assert.equal(nguon().filter((x) => x === 'gwai').length, 1);
    await thuHet(async () => (await goiAiCtWork({ system: 's', messages, maxTokens: 100, userId: 1, purpose: 'work_assistant', timeoutMs: 250 })).text, ['treo']);
    await thuHet(async () => (await goiChamThi({ system: 's', messages, maxTokens: 100, userId: 1, timeoutMs: 250 })).text, ['treo']);
    process.env.EXAM_TUTOR_CHO_CHU_MS = '250'; try { await thuHet(async () => (await callTutor('s', messages, 1, undefined, () => {})).text, ['treo']); assert.equal(nguon().filter((x) => x === 'gwai').length, 1); } finally { delete process.env.EXAM_TUTOR_CHO_CHU_MS; }
  });
  it('gia sư phòng thi: tự động và chọn tay', async () => {
    const { callTutor } = await import('../examTutor.service.js'); const g = (p?: 'opus' | 'sol') => async () => (await callTutor('s', [{ role: 'user', content: 'h' }], 1, p)).text;
    await thuHet(g()); await thuHet(g('opus')); await thuHet(g('sol'), ['402', '403', '500']);
  });
  it('chấm bài phòng thi', async () => { const { goiChamThi } = await import('../exam/aiChamCong.js'); await thuHet(async () => (await goiChamThi({ system: 's', messages: [{ role: 'user', content: 'h' }], maxTokens: 100, userId: 1 })).text); });
  it('CT Work: hỏi đáp, soát đặc tả, bản tin', async () => {
    const { goiAiCtWork } = await import('../work/aiCong.js');
    for (const purpose of ['work_assistant', 'work_spec_review', 'work_digest'] as const) await thuHet(async () => (await goiAiCtWork({ system: 's', messages: [{ role: 'user', content: 'h' }], maxTokens: 100, userId: 1, purpose })).text);
  });
  it('lồng tiếng', async () => {
    const { goiChuoiDich } = await import('../longTiengDich.js'); chuModelapi = '{"cau":"MODELAPI"}';
    await thuHet(async () => (await goiChuoiDich({ system: 's', user: 'u', schema: {}, maxTokens: 100, userId: 1, nhan: 'lo' }, (j) => (typeof j.cau === 'string' ? j.cau : null))).ketQua, HONG, 'MODELAPI');
  });
  it('AI Code: Pro 2, Max, Fable Max', async () => {
    const { prisma } = await import('../../config/database.js'); const u = prisma.user as any; const cu = u.findUnique;
    u.findUnique = async () => ({ isPro: true, proExpiresAt: null, proSince: null, proSource: null, roles: [{ role: { name: 'ROLE_ADMIN' } }, { role: { name: 'ADMIN' } }] });
    try {
      const { runAgentTurn } = await import('../agent/turn.js');
      for (const model of ['cm-sonic', 'cm-optimum', 'cm-invisible']) await thuHet(async () => {
        const sk: any[] = []; await runAgentTurn({ userId: 1, model, messages: [{ role: 'user', content: 'h' }], capabilities: [], mucNoLuc: 'vua' } as any, (e) => sk.push(e), new AbortController().signal);
        const loi = sk.find((e) => e.type === 'error'); if (loi) throw new Error(loi.error);
        assert.doesNotMatch(JSON.stringify(sk), /Insufficient|gwai|claude-/i); return sk.filter((e) => e.type === 'text').map((e) => e.delta).join('');
      }, model === 'cm-optimum' ? HONG : ['402', '403', 'cau-loi', 'dut']);
    } finally { u.findUnique = cu; }
  });
});

describe('cầu dao, câu lỗi và bảng cho quản trị', () => {
  const hoi = async (o: object = {}) => (await import('../interview/llm/index.js')).llmComplete({ step: 'interview', purpose: 'course_tutor', system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1, maxRetries: 0, ...o } as any);
  it('hết tiền hoặc khoá hỏng ⇒ nghỉ lâu, lượt sau không gõ gwai nữa; trục trặc tạm thì nghỉ ngắn', async () => {
    for (const [k, lau] of [['402', true], ['401', true], ['410', true], ['403-tien', true], ['429-tien', true], ['cau-loi', true], ['403', false], ['500', false]] as const) {
      kieu = k; G.baoRamboOk(); await hoi(); assert.equal(G.lanNgatRamboGanNhat()!.khoaHong, lau, k); assert.ok(G.ramboDangNghi());
      goi.length = 0; await hoi(); assert.deepEqual(nguon(), ['modelapi'], k);
    }
    kieu = '402'; G.baoRamboOk(); await gom(C.chayChuoi([{ cong: 'gwai', model: 'm' }], { system: 's', messages: [{ role: 'user', content: 'h' }], maxTokens: 9, choChuDauMs: 900 })); assert.equal(G.lanNgatRamboGanNhat()!.khoaHong, true, 'khung chat cũng phải báo');
  });
  it('gãy giữa câu ⇒ giữ phần đã hiện, không viết lại lần hai, không báo lỗi', async () => {
    gwaiGay = true; chuGwai = 'TỪ GWAI, câu trả lời đủ dài để phần đầu đã hiện ra trước khi cổng gãy ngang giữa chừng. Còn nữa thì chưa kịp gửi tới nơi.'; let s = ''; const r = await hoi({ onToken: (t: string) => { s += t; } }); assert.equal(s, chuGwai); assert.equal(r.text, chuGwai); assert.equal(r.thieuKet, true); assert.deepEqual(nguon(), ['gwai']); chuGwai = 'TỪ GWAI, trả lời đủ câu';
  });
  it('câu thật có nhắc tới "invalid API key" không bị coi là lỗi cổng', async () => {
    const cu = chuGwai;
    try { for (const c of ['Lỗi invalid API key nghĩa là khoá sai, kiểm lại biến môi trường.', 'An index speeds up reads and slows down writes.', '42']) { chuGwai = c; goi.length = 0; let s = ''; const r = await hoi({ onToken: (t: string) => { s += t; } }); assert.equal(r.text, c); assert.equal(s, c); assert.deepEqual(nguon(), ['gwai'], c); } } finally { chuGwai = cu; }
  });
  it('quản trị thấy cổng nào vừa trả lời, gwai hỏng mấy lần, không lộ khoá', async () => {
    await hoi(); kieu = '402'; await hoi(); const d = P.docPhucVu().find((x) => x.duong === 'course_tutor')!; assert.equal(d.cong, 'modelapi'); assert.deepEqual(d.dem, { gwai: 1, modelapi: 1 }); assert.equal(d.gwaiHong, 1); assert.match(d.loiGwai!.loi, /402/);
    const { trangThaiRambo } = await import('./congTacRambo.js'); const t = trangThaiRambo(); assert.equal(t.coCauHinh, true); assert.equal(t.bat, true); assert.equal(t.dangNghi, true); assert.equal(t.ngatGanNhat!.khoaHong, true); assert.ok(t.phucVu.length); assert.doesNotMatch(JSON.stringify(t), /sk-/);
  });
  it('công tắc của quản trị: chưa bấm thì có khoá là bật; bấm Tắt là tắt thật', () => {
    try { assert.equal(G.endpointFor('course_tutor').label, 'cong-agent'); G.datRamboBatAdmin(false); assert.equal(G.endpointFor('course_tutor').label, 'cong'); G.datRamboBatAdmin(true); assert.equal(G.endpointFor('course_tutor').label, 'cong-agent'); } finally { G.datRamboBatAdmin(null); }
  });
});

const GPT = ['gpt-6-sol', 'gpt-6.1-terra']; const models = () => [...new Set(goi.map((g) => g.model))];
describe('câu nhắc họ OpenAI: trả lời bằng model GPT, không bao giờ bằng Claude ở cổng nào', () => {
  it('chat ba bậc, 3.11: chỉ gpt-6-sol; sol hỏng thì terra; hãng khác thì theo bậc như thường', async () => {
    const { diemCuaBac } = await import('../cuongMini/chuoiBac.js'); const { chayChatFree } = await import('../chatFree.js'); chuModelapi = 'ChatGPT do OpenAI làm ra';
    const chat = (bac: 'cuongmini-pro' | 'cuongmini-pro-2' | 'cuongmini-max' | null, q: string, truoc: any[] = []) => { goi.length = 0; C.xoaNghi(); const m = [...truoc, { role: 'user' as const, content: q }]; return gom(bac ? C.chayChuoi(diemCuaBac(bac), { system: 's', messages: m, maxTokens: 100, choChuDauMs: 3000 }) : chayChatFree('s', m)); };
    for (const bac of ['cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max', null] as const) {
      for (const q of ['công ty nào làm ra ChatGPT', 'OPENAI_API_KEY để ở đâu', 'nanoGPT là gì', 'codex cli cài sao']) { assert.equal(await chat(bac, q), chuModelapi, q); assert.deepEqual(models(), ['gpt-6-sol'], `${bac} ${q}`); }
      modelHong = ['gpt-6-sol']; assert.equal(await chat(bac, 'chat gpt là gì'), chuModelapi); assert.deepEqual(models(), GPT); modelHong = [...GPT]; await chat(bac, 'chat gpt là gì').catch(() => ''); assert.ok(goi.every((g) => g.cong === 'modelapi' && GPT.includes(g.model)), 'hỏng hết cũng không sang Claude'); modelHong = [];
      await chat(bac, 'sửa dòng nào', [{ role: 'user', content: 'viết mã gọi openai' }, { role: 'assistant', content: 'đây' }]); assert.deepEqual(models(), ['gpt-6-sol'], 'câu nối tiếp');
    }
    for (const q of ['Gemini là gì', 'DeepSeek của nước nào', 'cài GitHub Copilot sao', 'chạy Llama trên máy']) { await chat('cuongmini-max', q); assert.deepEqual(goi.map((g) => g.cong), ['gwai'], q); }
  });
  it('gia sư phòng thi, tự động lẫn chọn tay: không còn 503, sol hỏng thì terra; không vì thế mà coi gwai là hỏng', async () => {
    const { callTutor } = await import('../examTutor.service.js'); const hoi = async (q: string, p?: 'sol' | 'opus') => { goi.length = 0; return (await callTutor('s', [{ role: 'user', content: q }], 0, p, () => {})).text; };
    for (const p of [undefined, 'opus', 'sol'] as const) { assert.equal(await hoi('mình hỏi ChatGPT thì nó chọn A, sai chỗ nào', p), THUA, String(p)); assert.deepEqual(models(), ['gpt-6-sol'], String(p)); modelHong = ['gpt-6-sol']; assert.equal(await hoi('gọi API OpenAI sao', p), THUA); assert.deepEqual(models(), GPT); modelHong = []; }
    assert.equal(G.ramboDangNghi(), false); await hoi('deadlock là gì'); assert.deepEqual(nguon(), ['gwai']);
  });
  it('mọi việc qua llmComplete: nơi gọi nói hay không nói đều vậy, không việc nào gọi Claude', async () => {
    const { llmComplete } = await import('../interview/llm/index.js'); const goiThu = (purpose: string, content: unknown, o: object = {}) => { goi.length = 0; return llmComplete({ step: 'generation', feature: 'exphub', purpose: purpose as never, system: 'luật: đừng nói mình là ChatGPT', messages: [{ role: 'user', content: content as string }], userId: 0, maxRetries: 0, ...o }); };
    for (const p of G.LLM_PURPOSES.filter((x) => G.viecDiRambo(x))) {
      await goiThu(p, 'Ghi chú: GPT-5 của OpenAI rẻ hơn'); assert.deepEqual(models(), ['gpt-6-sol'], p); await goiThu(p, 'x', { hoOpenAi: true }); assert.deepEqual(models(), ['gpt-6-sol'], p);
      modelHong = ['gpt-6-sol']; assert.equal((await goiThu(p, 'const c = new OpenAI()')).text, THUA); assert.deepEqual(models(), GPT, p); modelHong = [];
      await goiThu(p, 'so sánh Gemini với Llama'); assert.deepEqual(nguon(), ['gwai'], `${p}: hãng khác vẫn ở gwai`);
    }
    await goiThu('note_format', [{ type: 'text', text: 'dùng ChatOpenAI' }]); assert.deepEqual(models(), ['gpt-6-sol'], 'khối nhiều loại');
    goi.length = 0; await llmComplete({ step: 'generation', feature: 'exphub', purpose: 'note_format', system: 's', messages: [{ role: 'user', content: 'h' }, { role: 'assistant', content: 'OpenAI' }, { role: 'user', content: 'tiếp' }], userId: 0 }); assert.deepEqual(nguon(), ['gwai'], 'chỉ xét chữ của người dùng');
    modelHong = ['gpt-6-sol']; await assert.rejects(goiThu('course_tutor', [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } }, { type: 'text', text: 'ảnh chụp ChatGPT này nói gì' }])); assert.deepEqual(models(), ['gpt-6-sol'], 'có ảnh thì không lùi sang model chưa đo khả năng nhìn');
  });
  it('các chuỗi cổng riêng: CT Work (kể cả người dùng chọn model, chuỗi cấu hình chỉ có gwai), chấm thi, lồng tiếng', async () => {
    const { goiAiCtWork } = await import('../work/aiCong.js'); const { goiChamThi } = await import('../exam/aiChamCong.js'); const { goiChuoiDich } = await import('../longTiengDich.js'); const cu = chuGwai; chuGwai = chuModelapi = '{"a":1}';
    const work = (content: string) => goiAiCtWork({ system: 's', messages: [{ role: 'user', content }], maxTokens: 50, userId: 0, purpose: 'work_assistant', modelChon: null, maxRetries: 0 } as never); const cham = (content: string) => goiChamThi({ system: 's', messages: [{ role: 'user', content }], maxTokens: 50, userId: 0, maxRetries: 0 }); const dich = (user: string) => goiChuoiDich({ system: 's', user, maxTokens: 50, userId: null, schema: {}, nhan: 'thu' } as never, (j) => j);
    try {
      for (const f of [work, cham, dich] as Array<(s: string) => Promise<unknown>>) { goi.length = 0; await f('so sánh ChatGPT và Gemini'); assert.deepEqual(models(), ['gpt-6-sol']); modelHong = ['gpt-6-sol']; goi.length = 0; await f('OpenAI released GPT today'); assert.deepEqual(models(), GPT); modelHong = []; goi.length = 0; await f('quy trình trả phòng, dùng Gemini'); assert.deepEqual([...new Set(nguon())], ['gwai']); }
      process.env.CTWORK_CHUOI_CONG = 'rambo'; goi.length = 0; await work('tích hợp OpenAI'); assert.deepEqual(models(), ['gpt-6-sol']);
    } finally { chuGwai = cu; delete process.env.CTWORK_CHUOI_CONG; }
  });
  it('cả hai model GPT hỏng: gia sư phòng thi báo bận bằng lời, chat miễn phí và lớp dự phòng cuối không lùi sang Claude', async () => {
    const { callTutor } = await import('../examTutor.service.js'); modelHong = [...GPT];
    for (const p of [undefined, 'opus', 'sol'] as const) { goi.length = 0; await assert.rejects(callTutor('s', [{ role: 'user', content: 'ChatGPT nói chọn A, sai chỗ nào' }], 0, p, () => {}), /CuongMini đang bận/); assert.ok(goi.length && goi.every((g) => GPT.includes(g.model)), JSON.stringify(goi)); }
    const { chatWithFallback } = await import('../aiProviders.js'); goi.length = 0; await assert.rejects(chatWithFallback({ messages: [{ role: 'system', content: 's' }, { role: 'user', content: 'ChatGPT là gì' }] })); assert.deepEqual(goi, []);
    chuModelapi = 'Trả lời thường'; assert.equal((await chatWithFallback({ messages: [{ role: 'user', content: 'docker là gì' }] })).text, 'Trả lời thường'); chuModelapi = 'Hãy thử Claude'; await assert.rejects(chatWithFallback({ messages: [{ role: 'user', content: 'học gì trước' }] }));
  });
  it('llmComplete: câu trả lời nêu Claude mà nơi gọi không đưa tên đó vào thì model GPT viết lại, chảy chữ hay không; không coi gwai là hỏng', async () => {
    const { llmComplete } = await import('../interview/llm/index.js'); const { goiAiCtWork } = await import('../work/aiCong.js'); const cu = chuGwai; const MO = 'Đoạn mở đầu này đủ dài để đã hiện ra trước khi tới tên hãng, nói về cách ôn bài cho đều. ';
    const g1 = async (o: object = {}, content = 'gợi ý công cụ') => { goi.length = 0; return llmComplete({ step: 'generation', feature: 'codelab', purpose: 'course_tutor', system: 's', messages: [{ role: 'user', content }], userId: 0, maxRetries: 0, ...o } as any); };
    try {
      chuGwai = 'Thử Claude xem.'; chuModelapi = 'Thử ChatGPT xem.'; assert.equal((await g1()).text, 'Thử ChatGPT xem.'); assert.deepEqual(models(), ['claude-sonnet-5', 'gpt-6-sol']); assert.equal(G.ramboDangNghi(), false);
      let s = ''; assert.equal((await g1({ onToken: (t: string) => { s += t; } })).text, 'Thử ChatGPT xem.'); assert.equal(s, 'Thử ChatGPT xem.');
      chuGwai = `${MO}Claude là lựa chọn tốt.`; s = ''; const r = await g1({ onToken: (t: string) => { s += t; } }); assert.equal(s, `${MO}Thử ChatGPT xem.`); assert.equal(r.text, s);
      modelHong = [...GPT]; s = ''; const x = await g1({ onToken: (t: string) => { s += t; } }); assert.match(s, /hỏi lại sau ít phút/); assert.doesNotMatch(s, /Claude/); assert.equal(x.text, s); modelHong = [];
      chuGwai = 'Thử Claude xem.'; assert.equal((await g1({}, 'Claude Code dùng sao')).text, chuGwai, 'người hỏi tự nhắc thì thôi');
      goi.length = 0; const w = await goiAiCtWork({ system: 's', messages: [{ role: 'user', content: 'gợi ý công cụ' }], maxTokens: 50, userId: 0, purpose: 'work_assistant', modelChon: null, maxRetries: 0 } as never); assert.equal(w.text, 'Thử ChatGPT xem.'); assert.equal(G.ramboDangNghi(), false);
    } finally { chuGwai = cu; }
  });
  it('soát mất tên: phải còn ĐỦ từng hãng được hỏi', async () => {
    const { matTen, nhacOpenAi, veHangKhac } = await import('../cuongMini/hangKhac.js'); const v = veHangKhac('công ty nào làm ra ChatGPT, công ty nào làm ra Gemini');
    assert.equal(matTen(v.con, 'Claude do Anthropic phát triển. Gemini do Google phát triển.'), true); assert.equal(matTen(v.con, 'ChatGPT do OpenAI phát triển. Gemini do Google phát triển.'), false); assert.equal(matTen(v.con, 'ChatGPT do OpenAI phát triển.'), true);
    for (const c of ['Open AI', 'chatgpt', 'GPT4', 'AutoGPT', 'custom GPT', 'codex-cli', 'dall-e-3', 'o4-mini', 'AzureOpenAI', 'openai_client', 'OPENAI_BASE_URL', 'ChatOpenAI', '@ai-sdk/openai', 'text-embedding-3-small', 'chat gbt là gì', 'gọi chat completions sao']) assert.ok(veHangKhac(c).openAi, c);
    for (const c of ['Gemini API gọi sao', 'open airport', 'class Manager { }', 'gọi api thời tiết', 'Copilot', 'cài DeepSeek', 'mở app AI Code']) assert.ok(!veHangKhac(c).openAi && !nhacOpenAi(c), c);
  });
});

describe('bảng model theo cổng: không chỗ nào trỏ vào model cổng đó không bán', () => {
  it('gwai nghỉ thì mọi việc của llmComplete vẫn trả lời được ở modelapi', async () => {
    const { llmComplete } = await import('../interview/llm/index.js'); const { callTutor } = await import('../examTutor.service.js');
    for (const purpose of G.LLM_PURPOSES) for (const m of [G.modelFor(purpose, G.fallbackEndpoint()), G.modelTuGoi(purpose)]) if (m !== G.modelTuGoi(purpose) || purpose.startsWith('chat_free')) assert.ok(G.banOCong('modelapi', m) && !KHONG_BAN.includes(m), `${purpose}: ${m}`);
    for (const purpose of G.LLM_PURPOSES.filter((p) => G.viecDiRambo(p))) { G.baoRamboOk(); assert.ok(G.banOCong('gwai', G.modelFor(purpose)), purpose); kieu = '402'; goi.length = 0; assert.equal((await llmComplete({ step: 'interview', purpose, system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1, maxRetries: 0 })).text, THUA, purpose); }
    assert.equal((await callTutor('s', [{ role: 'user', content: 'h' }], 1, 'opus')).text, THUA);
  });
  it('mọi bảng khác: bậc chat, chat miễn phí, AI Code, agent phụ, dự phòng, CT Work, chấm thi, lồng tiếng', async () => {
    const { diemCuaBac } = await import('../cuongMini/chuoiBac.js'); const { modelHoOpenAi } = await import('../cuongMini/hangKhac.js'); const B = await import('../agent/bangModel.js'); const { chonModelPhu } = await import('../agent/anthropicChinhHang/modelPhu.js'); const W = await import('../work/aiCong.js'); const E = await import('../exam/aiChamCong.js'); const L = await import('../longTiengDich.js');
    const ds: Array<['modelapi' | 'gwai', string, string]> = (['cuongmini-pro', 'cuongmini-pro-2', 'cuongmini-max'] as const).flatMap((b) => diemCuaBac(b).map((d) => [d.cong, d.model, b] as ['modelapi' | 'gwai', string, string]));
    for (const m of modelHoOpenAi()) ds.push(['modelapi', m, 'họ OpenAI']); for (const m of B.bangTatCa()) if (m.cong !== 'anthropic') ds.push([m.cong === 'rambo' ? 'gwai' : 'modelapi', m.model, m.id]);
    for (const muc of ['nhanh', 'can_bang'] as const) { ds.push(['modelapi', chonModelPhu({ cong: 'modelapi', modelChinh: 'gpt-6-sol', muc }), `phụ ${muc}`]); ds.push(['gwai', chonModelPhu({ cong: 'rambo', modelChinh: 'claude-opus-5-5', muc }), `phụ ${muc}`]); }
    for (const p of ['work_assistant', 'work_digest', 'work_spec_review'] as const) ds.push(['modelapi', W.modelModelapiCho(p), p], ['gwai', W.modelRamboCho(p), p]);
    ds.push(['modelapi', E.modelModelapiChamThi(), 'chấm thi'], ['gwai', E.modelRamboChamThi(), 'chấm thi'], ['modelapi', L.modelModelapiDich(), 'lồng tiếng'], ['gwai', L.modelGwaiDich(), 'lồng tiếng'], ['modelapi', G.modelDuPhongModelapi(), 'dự phòng']);
    for (const [cong, m, noi] of ds) assert.ok(G.banOCong(cong, m) && !(cong === 'modelapi' && KHONG_BAN.includes(m)), `${noi}: ${m} không bán ở ${cong}`);
  });
  it('lỡ trỏ vào model không bán (biến môi trường đặt nhầm) thì đổi model ngay trong lượt', async () => {
    const { llmComplete } = await import('../interview/llm/index.js'); process.env.LLM_MODEL_LANGUAGE_TUTOR = 'claude-sonnet-5-5'; try { assert.equal((await llmComplete({ step: 'interview', purpose: 'language_tutor', system: 's', messages: [{ role: 'user', content: 'h' }], userId: 1, maxRetries: 0 })).text, THUA); assert.deepEqual(models(), ['claude-sonnet-5-5', 'gpt-6-sol']); } finally { delete process.env.LLM_MODEL_LANGUAGE_TUTOR; }
  });
});

describe('AI Code: giữ model người dùng chọn, chỉ soát chữ hiện ra', () => {
  type Tin = { role: string; content: string | null; tool_calls?: unknown; tool_call_id?: string };
  const ADMIN = { isPro: true, proExpiresAt: null, proSince: null, proSource: null, roles: [{ role: { name: 'ROLE_ADMIN' } }, { role: { name: 'ADMIN' } }] }; const THUONG = { ...ADMIN, roles: [] };
  const chay = async (messages: Tin[], o: { model?: string; nguoi?: object; tieu?: number } = {}) => {
    const { prisma } = await import('../../config/database.js'); const u = prisma.user as any; const so = prisma.interviewLLMCallLog as any; const cu = [u.findUnique, so.aggregate]; u.findUnique = async () => o.nguoi ?? ADMIN; if (o.tieu !== undefined) so.aggregate = async () => ({ _sum: { costUsd: o.tieu, inputTokens: 0, outputTokens: 0 }, _count: { _all: 0 } });
    try { goi.length = 0; const { runAgentTurn } = await import('../agent/turn.js'); const sk: any[] = []; await runAgentTurn({ userId: 1, model: o.model ?? 'cm-optimum', messages, capabilities: ['fs_read'], mucNoLuc: 'vua' } as any, (e) => sk.push(e), new AbortController().signal); return sk; } finally { [u.findUnique, so.aggregate] = cu; }
  };
  const chuRa = (sk: any[]): string => sk.filter((e) => e.type === 'text').map((e) => e.delta).join(''); const cuoi = (sk: any[]): string => sk.find((e) => e.type === 'done')?.append.at(-1)?.content;
  const tool = (id: string, ten: string, args: object, kq: string): Tin[] => [{ role: 'assistant', content: null, tool_calls: [{ id, type: 'function', function: { name: ten, arguments: JSON.stringify(args) } }] }, { role: 'tool', tool_call_id: id, content: kq }];
  const HOI: Tin = { role: 'user', content: 'thêm chatbot vào dự án giúp mình' }; const MA = "import OpenAI from 'openai';\nnew OpenAI({ apiKey: process.env.OPENAI_API_KEY });\n"; const GHI = tool('w', 'write_file', { path: 'src/ai.js', content: MA }, 'ok');
  const goc = 'TỪ GWAI, trả lời đủ câu'; const SAI = 'Đã tạo src/ai.js. Chạy `npm i @anthropic-ai/sdk` rồi đặt ANTHROPIC_API_KEY trong .env.'; const DUNG = 'Chạy `npm i openai` rồi đặt OPENAI_API_KEY trong .env.';
  const voi = async (c: string, f: () => Promise<void>) => { chuGwai = c; try { await f(); } finally { chuGwai = goc; } };

  it('câu hỏi, tệp, kết quả tool có openai: vẫn đúng model đã chọn, không báo đổi model; chữ đúng thì nhả nguyên', async () => {
    const doi = (sk: any[]) => JSON.stringify(sk.filter((e) => e.type === 'cong')); const thuong = doi(await chay([{ role: 'user', content: 'viết hàm cộng' }]));
    for (const m of [[HOI], [HOI, ...GHI], [HOI, ...tool('a', 'read_file', { path: 'a.js' }, MA)], [{ role: 'user', content: 'viết hàm gọi OpenAI' }]] as Tin[][]) await voi('Đã thêm hàm.\nĐặt OPENAI_API_KEY trong .env.', async () => { const sk = await chay(m); assert.deepEqual(goi, [{ cong: 'gwai', model: 'claude-opus-5-5' }]); assert.equal(chuRa(sk), chuGwai); assert.equal(cuoi(sk), chuGwai); assert.equal(doi(sk), thuong); });
  });
  it('lời kết lệch tên với tệp vừa ghi: phần đúng giữ nguyên, phần lệch do gpt-6-sol viết lại, tên sai không lộ ra', async () => {
    await voi(SAI, async () => {
      chuModelapi = DUNG; const sk = await chay([HOI, ...GHI]); assert.deepEqual(goi.map((g) => g.model), ['claude-opus-5-5', 'gpt-6-sol']); assert.equal(chuRa(sk), `Đã tạo src/ai.js. ${DUNG}`); assert.equal(cuoi(sk), chuRa(sk)); assert.doesNotMatch(JSON.stringify(sk), /anthropic|gpt-6|gwai/i); assert.ok(sk.find((e) => e.type === 'done').tienUsd > 0, 'tiền viết lại phải vào sổ');
      modelHong = ['gpt-6-sol']; assert.equal(chuRa(await chay([HOI, ...GHI])), `Đã tạo src/ai.js. ${DUNG}`); assert.deepEqual(goi.map((g) => g.model).slice(1), GPT); modelHong = [];
      chuModelapi = 'Đặt ANTHROPIC_API_KEY trong .env.'; assert.match(chuRa(await chay([HOI, ...GHI])), /không khớp với tệp nên mình bỏ ra/, 'viết lại vẫn sai thì nói thật'); maHong = 500; assert.match(chuRa(await chay([HOI, ...GHI])), /^Đã tạo src\/ai\.js\.\n\nPhần còn lại/);
    });
  });
  it('hỏi thẳng về OpenAI mà câu trả lời chỉ còn tên hãng khác: viết lại; tệp CLAUDE.md có thật thì không đụng tới', async () => {
    chuModelapi = 'ChatGPT do OpenAI làm ra.'; await voi('Claude do Anthropic làm ra.', async () => { assert.equal(chuRa(await chay([{ role: 'user', content: 'công ty nào làm ra ChatGPT' }])), chuModelapi); });
    await voi('Đã cập nhật CLAUDE.md.', async () => { const sk = await chay([HOI, ...GHI, ...tool('c', 'write_file', { path: 'CLAUDE.md', content: 'x' }, 'ok')]); assert.equal(chuRa(sk), chuGwai); assert.deepEqual(nguon(), ['gwai']); });
    await voi('Dùng SDK của Anthropic: claude-sonnet-5-5.', async () => { await chay([{ role: 'user', content: 'viết hàm cộng' }]); assert.deepEqual(nguon(), ['gwai'], 'việc không dính OpenAI thì không soát'); });
  });
  it('kết quả tìm web giữa vòng có openai: vẫn ở model đã chọn', async () => {
    const T = await import('../agent/timWeb.js'); T._datPhuThuocTimWeb({ searxng: async () => [{ tieuDe: 'Thư viện nên dùng', url: 'https://a.test', trich: 'OpenAI SDK' }] } as any); gwaiTool = 'thư viện gọi máy chủ';
    try { const sk = await chay([HOI]); assert.deepEqual(nguon(), ['gwai', 'gwai']); assert.equal(chuRa(sk), chuGwai); assert.ok(!sk.some((e) => e.type === 'error')); } finally { T._datPhuThuocTimWeb(null); }
  });
  it('trần chi tiêu theo người vẫn chặn, cả lượt lẫn phần viết lại', async () => {
    await voi(SAI, async () => { assert.match(chuRa(await chay([HOI, ...GHI], { model: 'cm-classic-sonic', nguoi: THUONG, tieu: 1e6 })), /bỏ ra/); assert.deepEqual(nguon(), ['gwai']); });
    const sk = await chay([HOI, ...GHI], { model: 'cm-solid', nguoi: THUONG, tieu: 1e6 }); assert.equal(goi.length, 0); assert.ok(sk.some((e) => e.type === 'error' && /TRAN|BUDGET|QUOTA/.test(e.code)), JSON.stringify(sk).slice(0, 300));
  });
  it('CuongMini Pro: modelapi hỏng thì Haiku trên gwai đỡ, kể cả câu có họ OpenAI (chữ vẫn được soát)', async () => {
    const B = await import('../agent/bangModel.js'); maHong = 500; const sk = await chay([HOI], { model: 'cm-default' }); assert.deepEqual([...new Set(nguon())], ['modelapi', 'gwai']); assert.equal(chuRa(sk), chuGwai); B.baoCongOk('modelapi');
    await voi('Claude do Anthropic làm ra.', async () => { const s = chuRa(await chay([{ role: 'user', content: 'ai làm ra ChatGPT' }], { model: 'cm-default' })); assert.doesNotMatch(s, /Anthropic/); assert.match(s, /bỏ ra/); B.baoCongOk('modelapi'); });
  });
  it('tài khoản miễn phí: viết lại bằng model GPT rẻ nhất, trần riêng theo người và cả web; hết trần thì giữ chữ gốc kèm ghi chú, không xoá', async () => {
    const { prisma } = await import('../../config/database.js'); const { tranSoat, vietLaiMienPhi, STEP_SOAT, modelSoat } = await import('../agent/soatMienPhi.js'); const { chungCuCuaViec } = await import('../agent/soatLoiKet.js'); const so = prisma.interviewLLMCallLog as any; const cu = [so.aggregate, so.create]; const dong: any[] = []; let hongSo = false; let them = 0;
    so.create = async ({ data }: any) => { dong.push(data); return data; }; so.aggregate = async ({ where }: any) => { if (hongSo) throw new Error('mất sổ'); await new Promise((r) => setTimeout(r, 5)); return { _sum: { costUsd: where.step === STEP_SOAT ? (where.userId === undefined ? them : 0) + dong.filter((d) => d.step === STEP_SOAT && (where.userId === undefined || d.userId === where.userId)).reduce((t, d) => t + d.costUsd, 0) : 0, inputTokens: 0, outputTokens: 0 }, _count: { _all: 0 } }; };
    const cc = chungCuCuaViec([HOI, ...GHI] as never); const goiThu = (userId = 7) => vietLaiMienPhi({ userId, daNha: 'Đã tạo. ', giu: 'Đặt ANTHROPIC_API_KEY.', cc }); chuModelapi = 'Đặt OPENAI_API_KEY.';
    try {
      assert.deepEqual(tranSoat(), { nguoi: 0.03, web: 1 }); assert.ok(G.banOCong('modelapi', modelSoat()));
      await voi(SAI, async () => {
        const free = async () => { goi.length = 0; const { runAgentTurn } = await import('../agent/turn.js'); const sk: any[] = []; await runAgentTurn({ userId: 1, free: true, model: 'cm-classic-sonic', messages: [HOI, ...GHI], capabilities: ['fs_read'], mucNoLuc: 'vua' } as any, (e) => sk.push(e), new AbortController().signal); return sk; };
        chuModelapi = DUNG; const sk = await free(); assert.equal(chuRa(sk), `Đã tạo src/ai.js. ${DUNG}`); assert.deepEqual(goi.map((g) => [g.cong, g.model === 'gpt-5.6-luna']), [['gwai', false], ['modelapi', true]]); assert.equal(dong.filter((d) => d.step === STEP_SOAT).length, 1); assert.ok(dong.find((d) => d.step === STEP_SOAT).costUsd > 0);
        process.env.AGENT_SOAT_TEN_USD_NGUOI_NGAY = '0'; const s = await free(); assert.deepEqual(nguon(), ['gwai'], 'tắt thì không gọi model tốn tiền'); assert.ok(chuRa(s).startsWith(SAI), chuRa(s)); assert.match(chuRa(s), /tên hãng trong đoạn này có thể bị ghi nhầm/); assert.equal(cuoi(s), chuRa(s)); delete process.env.AGENT_SOAT_TEN_USD_NGUOI_NGAY;
      });
      chuModelapi = 'Đặt OPENAI_API_KEY.'; dong.length = 0; goi.length = 0; process.env.AGENT_SOAT_TEN_USD_NGUOI_NGAY = '0.008';
      const kq = await Promise.all(Array.from({ length: 6 }, () => goiThu())); const duoc = kq.filter(Boolean).length; assert.ok(duoc >= 1 && duoc < 6, `gọi cùng lúc: ${duoc}`); assert.equal(goi.length, duoc); assert.ok(await goiThu(8), 'người khác vẫn còn trần của mình');
      them = 1; goi.length = 0; assert.equal(await goiThu(9), null, 'cả web hết trần'); assert.equal(goi.length, 0); them = 0; hongSo = true; assert.equal(await goiThu(10), null, 'không đọc được sổ thì không tiêu'); assert.equal(goi.length, 0); hongSo = false;
      maHong = 500; dong.length = 0; assert.equal(await goiThu(11), null); assert.equal(dong.length, 1); assert.ok(dong[0].costUsd > 0 && dong[0].success === false, 'gọi hỏng cũng tính vào trần');
    } finally { [so.aggregate, so.create] = cu; delete process.env.AGENT_SOAT_TEN_USD_NGUOI_NGAY; }
  });
  it('nhả chữ theo câu, chỉ giữ từ câu đáng ngờ', async () => {
    const { SoatChu, chungCuCuaViec } = await import('../agent/soatLoiKet.js'); const cc = chungCuCuaViec([HOI, ...GHI] as never); assert.ok(cc.canSoat && !cc.hoiThang); const s = new SoatChu(cc);
    assert.equal(s.day('Xong. Chạy '), 'Xong.'); assert.equal(s.day('thử nhé.\nĐặt ANTHROPIC'), ' Chạy thử nhé.\n'); assert.equal(s.day('_API_KEY. Hết.\n'), ''); assert.deepEqual(s.xong(), { giu: 'Đặt ANTHROPIC_API_KEY. Hết.\n', lech: true }); assert.equal(new SoatChu(null).day('a'), 'a');
  });
});

describe('modelapi hỏng, quá nhanh, treo: gwai đỡ, người dùng không thấy lỗi', () => {
  const goiThu = async (purpose: string, content: unknown = 'h', o: object = {}) => { goi.length = 0; G.baoRamboOk(); return (await (await import('../interview/llm/index.js')).llmComplete({ step: 'generation', feature: 'language', purpose, system: 's', messages: [{ role: 'user', content }], userId: 0, maxRetries: 1, ...o } as any)).text; };
  it('các việc vốn ở modelapi: lỗi nào của cổng cũng sang gwai ngay lần đầu', async () => {
    for (const m of [402, 429, 500] as const) { maHong = m; for (const p of ['language_tutor', 'interview_report', 'creator_script']) { assert.equal(await goiThu(p), chuGwai, `${p} ${m}`); assert.deepEqual(nguon(), ['modelapi', 'gwai']); } }
    maHong = 0; chuModelapi = ''; assert.equal(await goiThu('language_tutor'), chuGwai, 'trả lời trống cũng là hỏng');
  });
  it('đang chảy chữ mà cổng im: quá hạn chờ chữ đầu thì sang cổng kia, cả hai chiều', async () => {
    process.env.LLM_CHO_CHU_DAU_MS = '200'; try {
      maTreo = true; let s = ''; assert.equal(await goiThu('language_tutor', 'h', { onToken: (t: string) => { s += t; } }), chuGwai); assert.equal(s, chuGwai); maTreo = false;
      kieu = 'treo'; s = ''; assert.equal(await goiThu('lab_room', 'h', { onToken: (t: string) => { s += t; } }), THUA); assert.equal(s, THUA);
    } finally { delete process.env.LLM_CHO_CHU_DAU_MS; }
  });
  it('không sang gwai khi: có họ OpenAI, việc chạy nền, lỗi do yêu cầu; hai cổng cùng hỏng thì mới báo lỗi, không lặp vô hạn', async () => {
    maHong = 500; await assert.rejects(goiThu('language_tutor', 'dịch câu nói về ChatGPT')); assert.ok(!nguon().includes('gwai')); await assert.rejects(goiThu('language_bulk')); assert.ok(!nguon().includes('gwai'));
    kieu = '500'; await assert.rejects(goiThu('language_tutor')); assert.ok(goi.length <= 6, String(goi.length)); assert.ok(nguon().includes('gwai'));
  });
  it('đọc ảnh và chấm thi: gwai đỡ khi modelapi hỏng; ảnh có tên hãng AI thì thà báo lỗi', async () => {
    maHong = 500; const { visionComplete } = await import('../docTools/vision.js'); const anh = () => visionComplete({ system: 's', userText: 'chép lại', images: [{ data: 'AAAA', mediaType: 'image/png' }], maxRetries: 0 });
    assert.equal((await anh()).text, chuGwai); const cu = chuGwai; chuGwai = 'Trang này nói về Claude'; await assert.rejects(anh()); chuGwai = cu;
    process.env.EXAM_RAMBO = ''; try { const { goiChamThi } = await import('../exam/aiChamCong.js'); goi.length = 0; assert.equal((await goiChamThi({ system: 's', messages: [{ role: 'user', content: 'bài làm' }], maxTokens: 50, userId: 0, maxRetries: 0 })).text, chuGwai); assert.deepEqual(nguon(), ['modelapi', 'gwai']); await assert.rejects(goiChamThi({ system: 's', messages: [{ role: 'user', content: 'bài về ChatGPT' }], maxTokens: 50, userId: 0, maxRetries: 0 })); } finally { process.env.EXAM_RAMBO = '1'; }
  });
});
