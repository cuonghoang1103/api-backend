/** Bảng quyền CuongMini theo loại người dùng, lượt trong ngày, ngăn dùng thử; rồi chạy TRỌN khung chat với hai cổng giả ở 127.0.0.1. Không ra mạng, không cần CSDL. */
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, beforeEach, test } from 'node:test';

type Kieu = 'du' | 'loi' | '429' | 'im' | 'trong';
const goi: Array<{ cong: string; model: string; body: any }> = []; const kieu: Record<string, Kieu> = {};
const may = (cong: string) => http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => {
    const j = JSON.parse(b); goi.push({ cong, model: j.model, body: j }); const k = kieu[`${cong}:${j.model}`] ?? kieu[cong] ?? 'du';
    if (k === 'loi') { r.writeHead(500); r.end('{}'); return; }
    if (k === '429') { r.writeHead(429, { 'retry-after': '30' }); r.end('{}'); return; }
    r.writeHead(200, { 'content-type': 'text/event-stream' }); const gui = (o: unknown) => r.write(`data: ${JSON.stringify(o)}\n\n`);
    if (k === 'im') { r.write(': ka\n\n'); return; }
    const chu = `tra loi boi ${cong}:${String(j.model).replace("claude-", "")}`;
    if (q.url!.endsWith('/messages')) {
      gui({ type: 'message_start', message: { usage: { input_tokens: 1000 } } }); if (k !== 'trong') gui({ type: 'content_block_delta', delta: { type: 'text_delta', text: chu } });
      gui({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 100 } });
    } else { if (k !== 'trong') gui({ choices: [{ delta: { content: chu } }] }); gui({ choices: [{ delta: {}, finish_reason: 'stop' }] }); gui({ choices: [], usage: { prompt_tokens: 1000, completion_tokens: 100 } }); }
    r.end();
  });
});
const gw = may('gwai'); const ma = may('modelapi');
for (const s of [gw, ma]) await new Promise<void>((z) => { s.listen(0, '127.0.0.1', () => z()); });
const { prisma } = await import('../../config/database.js'); await import('../../config/env.js');
for (const k of Object.keys(process.env)) if (/LLM|GATEWAY|GWAI|ANTHROPIC|RAMBO|OPENAI|OPENROUTER|GROQ|CHAT_|CUONGMINI/.test(k)) delete process.env[k];
const goc = (s: http.Server) => `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
Object.assign(process.env, { LLM_GATEWAY_BASE_URL: goc(ma), LLM_GATEWAY_API_KEY: 'sk-gia', LLM_GATEWAY_API_KEY_GPT: 'sk-gia', GWAI_BASE_URL: goc(gw), GWAI_API_KEY: 'sk-gia' });
const thatFetch = globalThis.fetch; globalThis.fetch = ((u: string, o: RequestInit) => { if (!String(u).startsWith('http://127.0.0.1:')) throw new Error(`Test không được ra mạng: ${u}`); return thatFetch(u, o); }) as typeof fetch;
const luu: any[] = [];
for (const [k, v] of Object.entries({
  documentChunk: { findMany: async () => [] }, $queryRaw: async () => [], chatMessage: { create: async ({ data }: any) => { luu.push(data); return { id: luu.length }; }, count: async () => 0 },
  chatSession: { findUnique: async () => ({ id: 's' }), update: async () => ({}), updateMany: async () => ({}), create: async () => ({}), upsert: async () => ({}) },
  interviewLLMCallLog: { create: async () => ({}), aggregate: async () => ({ _sum: {} }) }, course: { findMany: async () => [] }, proPlan: { findMany: async () => [] }, anthropicKey: { count: async () => 0, findMany: async () => [] },
})) Object.defineProperty(prisma, k, { value: v, configurable: true });

const L = await import('./luotModel.js'); const C = await import('./chayCong.js'); const { aiService, moLuotChat } = await import('../ai.service.js'); const G = await import('../llm/gateway.js');
const NGUOI: Record<number, { pro: boolean; emailOk: boolean }> = { 1: { pro: false, emailOk: true }, 2: { pro: true, emailOk: true }, 3: { pro: false, emailOk: false }, 4: { pro: false, emailOk: true } };
beforeEach(() => { goi.length = 0; luu.length = 0; for (const k of Object.keys(kieu)) delete kieu[k]; C.xoaNghi(); G.baoRamboOk(); L.datKho(L.khoRam()); L.datDocNguoi(async (id) => NGUOI[id]!); L.datDongHo(() => Date.parse('2026-12-24T03:00:00Z')); });
after(() => { for (const s of [gw, ma]) { s.closeAllConnections(); s.close(); } L.datKho(null); L.datDocNguoi(); L.datDongHo(); globalThis.fetch = thatFetch; });
const con = async (u: number, m: string) => (await L.xemLuot(u)).model.find((x) => x.id === m)!.con;
const nghi = () => new Promise((z) => setTimeout(z, 5));

test('bảng quyền: khách, tài khoản thường, chưa xác thực email, Pro', async () => {
  const kq = async (u: number | undefined) => Object.fromEntries(await Promise.all(L.MA_MODEL.slice(1).map(async (m) => { const r = await L.xinLuot(u, m as any); r.cho?.tra(); return [m, r.tuChoi?.ma ?? r.cho!.gioiHan]; })));
  assert.deepEqual(await kq(undefined), { 'cuongmini-pro': 'MODEL_CAN_DANG_NHAP', 'cuongmini-pro-2': 'MODEL_CAN_DANG_NHAP', 'cuongmini-max': 'MODEL_CAN_DANG_NHAP' });
  assert.deepEqual(await kq(1), { 'cuongmini-pro': 20, 'cuongmini-pro-2': 20, 'cuongmini-max': 10 });
  assert.deepEqual(await kq(3), { 'cuongmini-pro': 'MODEL_CAN_XAC_THUC_EMAIL', 'cuongmini-pro-2': 'MODEL_CAN_XAC_THUC_EMAIL', 'cuongmini-max': 'MODEL_CAN_XAC_THUC_EMAIL' });
  assert.deepEqual(await kq(2), { 'cuongmini-pro': null, 'cuongmini-pro-2': null, 'cuongmini-max': null });
  const k = await L.xemLuot(undefined); assert.equal(k.khach, true); assert.deepEqual(k.model.map((m) => m.canDangNhap), [false, true, true, true]);
  const p = await L.xemLuot(2); assert.equal(p.voHan, true); assert.ok(p.model.every((m) => m.gioiHan === null)); assert.deepEqual(p.duLieu, { tienDo: false, lichSuThi: false });
  assert.equal((await L.xemLuot(3)).canXacThucEmail, true);
});

test('hết 10 câu Max: báo còn model nào; model khác và người khác không bị ảnh hưởng; qua 0 giờ Việt Nam thì có lại', async () => {
  L.datDongHo(() => Date.parse('2026-12-24T16:59:50Z')); // 23:59:50 ngày 24 giờ Việt Nam
  for (let i = 0; i < 10; i++) (await L.xinLuot(1, 'cuongmini-max')).cho!.chot(0.001);
  const t = (await L.xinLuot(1, 'cuongmini-max')).tuChoi!;
  assert.equal(t.ma, 'HET_LUOT_MODEL'); assert.deepEqual(t.conDung, ['cuongmini-3.11', 'cuongmini-pro', 'cuongmini-pro-2']); assert.equal(t.tinhLaiLuc, '2026-12-24T17:00:00.000Z');
  assert.ok((await L.xinLuot(1, 'cuongmini-pro')).cho); assert.ok((await L.xinLuot(4, 'cuongmini-max')).cho);
  L.datDongHo(() => Date.parse('2026-12-24T17:00:01Z')); assert.equal(await con(1, 'cuongmini-max'), 10); assert.equal((await L.xemLuot(1)).tinhLaiLuc, '2026-12-25T17:00:00.000Z');
});

test('30 yêu cầu cùng lúc chỉ được đúng 20; trả lượt nhiều lần vẫn chỉ cộng một', async () => {
  const kq = await Promise.all(Array.from({ length: 30 }, () => L.xinLuot(1, 'cuongmini-pro'))); const duoc = kq.filter((x) => x.cho); assert.equal(duoc.length, 20); assert.equal(await con(1, 'cuongmini-pro'), 0);
  duoc[0]!.cho!.tra(); duoc[0]!.cho!.tra(); duoc[0]!.cho!.chot(); await nghi(); assert.equal(await con(1, 'cuongmini-pro'), 1);
});

test('câu hỏi vắt qua nửa đêm mà hỏng: lượt trả về đúng ngày cũ, không cho thêm lượt ngày mới', async () => {
  L.datDongHo(() => Date.parse('2026-12-24T16:59:59Z')); const c = (await L.xinLuot(1, 'cuongmini-max')).cho!;
  L.datDongHo(() => Date.parse('2026-12-24T17:00:05Z')); c.tra(); await nghi(); assert.equal(await con(1, 'cuongmini-max'), 10);
  for (let i = 0; i < 10; i++) assert.ok((await L.xinLuot(1, 'cuongmini-max')).cho); assert.ok((await L.xinLuot(1, 'cuongmini-max')).tuChoi);
});

test('ngăn dùng thử của tài khoản thường: hết thì nói đúng lý do, Pro không dính; câu báo VI/EN, iOS không nhắc nâng cấp', async () => {
  (await L.xinLuot(4, 'cuongmini-max')).cho!.chot(3.01); await nghi();
  const t = (await L.xinLuot(1, 'cuongmini-pro')).tuChoi!; assert.equal(t.ma, 'HET_NGAN_DUNG_THU'); assert.equal(t.con, 20);
  assert.match(L.cauTuChoi(t), /của cả web đã hết/); assert.doesNotMatch(L.cauTuChoi(t), /dùng hết 20/); assert.ok((await L.xinLuot(2, 'cuongmini-pro')).cho);
  const h = { ...t, ma: 'HET_LUOT_MODEL' as const };
  assert.match(L.cauTuChoi(h), /hết 20 câu của CuongMini Pro\. .*nâng cấp Pro/); assert.doesNotMatch(L.cauTuChoi(h, { ios: true }), /nâng cấp/); assert.match(L.cauTuChoi(h, { en: true }), /used all 20 CuongMini Pro questions/); assert.doesNotMatch(L.cauTuChoi(h, { en: true, ios: true }), /upgrade/i);
  const e = L.loiTuChoi(h); assert.equal(e.statusCode, 429); assert.equal((e.data as any).conDung[0], 'cuongmini-3.11');
});

test('đổi số bằng env', async () => { process.env.CUONGMINI_LUOT_MAX = '2'; try { assert.equal(await con(1, 'cuongmini-max'), 2); } finally { delete process.env.CUONGMINI_LUOT_MAX; } });

// ─── Trọn đường khung chat ───
const chat = async (o: any) => { const meta: any = {}; let s = ''; for await (const p of aiService.streamChat({ sessionId: 's', message: 'CCU là gì', choTimWeb: false, ...o }, meta)) if (typeof p === 'string') s += p; await nghi(); return { s, meta, qua: goi.map((g) => `${g.cong}:${g.model}`) }; };

test('Max: gwai trả lời, trừ đúng một lượt và tính tiền vào ngăn', async () => {
  const r = await chat({ userId: 1, model: 'cuongmini-max' }); assert.match(r.s, /gwai:opus-5-5/); assert.equal(r.meta.effective, 'cuongmini-max'); assert.equal(r.meta.fellBack, false); assert.equal(r.meta.luot.con, 9); assert.equal(await con(1, 'cuongmini-max'), 9);
});

test('gwai hỏng: modelapi trả lời trong cùng lượt, vẫn là bậc đã chọn; lượt sau bỏ qua gwai', async () => {
  kieu.gwai = 'loi'; const r = await chat({ userId: 1, model: 'cuongmini-pro-2' }); assert.deepEqual(r.qua, ['gwai:claude-sonnet-5-5', 'modelapi:gpt-6-sol']); assert.equal(r.meta.fellBack, false); assert.equal(await con(1, 'cuongmini-pro-2'), 19);
  assert.doesNotMatch(r.s + JSON.stringify(luu), /HTTP 500/); goi.length = 0; assert.deepEqual((await chat({ userId: 1, model: 'cuongmini-pro-2' })).qua, ['modelapi:gpt-6-sol']);
});

test('cả bậc hỏng: 3.11 trả lời, báo đã lùi, không trừ lượt', async () => {
  kieu.gwai = 'loi'; kieu['modelapi:gpt-6-sol'] = 'loi'; const r = await chat({ userId: 1, model: 'cuongmini-pro-2' });
  assert.match(r.s, /modelapi:haiku-5-5/); assert.equal(r.meta.effective, 'cuongmini-3.11'); assert.equal(r.meta.fellBack, true); assert.equal(await con(1, 'cuongmini-pro-2'), 20);
});

test('bấm Dừng: trước chữ đầu không trừ; đã có chữ thì tính một câu', async () => {
  kieu.gwai = 'im'; const c = new AbortController(); setTimeout(() => c.abort(), 40); await chat({ userId: 1, model: 'cuongmini-max', signal: c.signal }); assert.equal(await con(1, 'cuongmini-max'), 10); assert.deepEqual(goi.map((g) => g.cong), ['gwai'], 'không gọi thêm model nào cho người đã đi');
  delete kieu.gwai; const g = aiService.streamChat({ userId: 1, sessionId: 's', message: 'x', model: 'cuongmini-max', choTimWeb: false }, {} as any); await g.next(); await g.return(); await nghi(); assert.equal(await con(1, 'cuongmini-max'), 9);
});

test('modelapi báo quá nhanh: nhóm model đó nghỉ theo Retry-After, nhóm khác vẫn chạy', async () => {
  kieu.modelapi = '429'; const d = { cong: 'modelapi' as const, model: 'gpt-6-sol' }; const o = { system: 's', messages: [{ role: 'user' as const, content: 'x' }], maxTokens: 10, choChuDauMs: 1000 };
  await assert.rejects(async () => { for await (const _ of C.chayDiem(d, o)) { /* */ } }, /429/); const nay = Date.now();
  assert.equal(C.diemDungDuoc({ cong: 'modelapi', model: 'gpt-6.1-terra' }, nay + 25_000), false); assert.equal(C.diemDungDuoc({ cong: 'modelapi', model: 'claude-haiku-5-5' }, nay), true); assert.equal(C.diemDungDuoc(d, nay + 31_000), true);
  assert.equal(C.choTheoRetryAfter('3600'), 120_000); assert.equal(C.choTheoRetryAfter('0'), 5_000); assert.equal(C.choTheoRetryAfter(null), 20_000); assert.equal(C.choTheoRetryAfter('rác'), 20_000);
});

test('khách và tài khoản hết lượt ở app cũ: tự chạy 3.11, báo hạ bậc; ảnh ở 3.11 thì chạy Pro 2 và trừ lượt Pro 2', async () => {
  const k = await chat({ model: 'cuongmini-max' }); assert.match(k.s, /haiku-5-5/); assert.equal(k.meta.reason, 'pro_required'); assert.equal(k.meta.requested, 'cuongmini-max');
  goi.length = 0; const a = await chat({ userId: 1, model: 'cuongmini-3.11', images: [{ media_type: 'image/png', data: 'AA' }] }); assert.equal(a.meta.reason, 'nang_bac_tep'); assert.deepEqual(a.qua, ['gwai:claude-sonnet-5-5']); assert.equal(await con(1, 'cuongmini-pro-2'), 19); assert.match(JSON.stringify(goi[0]!.body.messages), /"type":"image"/);
  assert.equal((await moLuotChat(undefined, 'cuongmini-3.11', true)).tuChoi!.ma, 'MODEL_CAN_DANG_NHAP'); assert.equal((await moLuotChat(1, 'model-la', false)).bac, 'cuongmini-3.11');
});

test('3.11: ai cũng hỏi được, không đụng sổ lượt', async () => { for (const userId of [undefined, 1, 2, 3]) assert.match((await chat({ userId })).s, /haiku-5-5/); assert.equal(await con(1, 'cuongmini-pro'), 20); });
