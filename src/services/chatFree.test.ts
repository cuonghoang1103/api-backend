/** CuongMini 3.11: chuỗi model (cổng giả ở 127.0.0.1) và chống spam của khách. Không ra mạng, không cần CSDL. */
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, beforeEach, test } from 'node:test';
import express from 'express';

type Kieu = 'du' | 'loi' | 'im' | 'trong' | 'cham429' | 'gay';
const goi: any[] = []; const kieu: Record<string, Kieu> = {}; let ngat = 0;
const cong = http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => {
    const j = JSON.parse(b); goi.push(j); const k = kieu[j.model] ?? 'du'; r.on('close', () => { if (!r.writableFinished) ngat++; });
    if (k === 'loi') { r.writeHead(503, { 'content-type': 'application/json' }); r.end('{"error":{"message":"hong"}}'); return; }
    if (k === 'cham429') { r.writeHead(429); r.end('rate'); return; }
    r.writeHead(200, { 'content-type': 'text/event-stream' });
    const gui = (o: unknown) => r.write(`data: ${JSON.stringify(o)}\n\n`);
    if (k === 'im') { gui({ choices: [{ delta: { role: 'assistant' } }] }); return; }
    if (k !== 'trong') { gui({ choices: [{ delta: { content: 'xin ' } }] }); gui({ choices: [{ delta: { content: 'chào' } }] }); }
    if (k === 'gay') { setTimeout(() => r.destroy(), 10); return; }
    gui({ choices: [], usage: { prompt_tokens: 1000, completion_tokens: 10 } }); r.write('data: [DONE]\n\n'); r.end();
  });
});
await new Promise<void>((z) => { cong.listen(0, '127.0.0.1', () => z()); });
for (const k of Object.keys(process.env)) if (/LLM|GATEWAY|ANTHROPIC|RAMBO|OPENAI|CHAT_/.test(k)) delete process.env[k];
Object.assign(process.env, {
  LLM_GATEWAY_BASE_URL: `http://127.0.0.1:${(cong.address() as AddressInfo).port}/v1`, LLM_GATEWAY_API_KEY: 'sk-gia', LLM_GATEWAY_API_KEY_GPT: 'sk-gia', LLM_DAILY_COST_HARD_USD: '0', LLM_DAILY_COST_SOFT_USD: '0',
  LLM_MODEL_CHAT_FREE: 'gpt-a', LLM_MODEL_CHAT_FREE_LUI: 'gpt-b', CHAT_FREE_CHO_CHU_MS: '600',
});
const F = await import('./chatFree.js'); const C = await import('./cuongMini/chayCong.js'); const K = await import('./chatKhach.js');
// Nạp cấu hình có thể kéo khoá thật từ .env vào: gỡ cổng thứ hai, và chặn mọi lời gọi ra ngoài.
for (const k of Object.keys(process.env)) if (/GWAI|AGENT_GATEWAY/.test(k)) delete process.env[k];
const thatFetch = globalThis.fetch; globalThis.fetch = ((u: string, o: RequestInit) => { if (!String(u).startsWith('http://127.0.0.1:')) throw new Error(`Test không được ra mạng: ${u}`); return thatFetch(u, o); }) as typeof fetch;
beforeEach(() => { goi.length = 0; ngat = 0; for (const k of Object.keys(kieu)) delete kieu[k]; C.xoaNghi(); });
after(() => { cong.closeAllConnections(); cong.close(); });
const hoi = async (model: string, o = {}) => { let s = ''; for await (const t of C.chayDiem({ cong: 'modelapi', model }, { system: 's', messages: [{ role: 'user', content: 'x' }], maxTokens: 100, muc: 'low', choChuDauMs: 600, ...o })) s += t; return s; };
const con = (nay = Date.now()) => F.diemChatFree().filter((d) => C.diemDungDuoc(d, nay)).map((d) => d.model);
const ca = async (o = {}) => { let s = ''; const g = F.chayChatFree('s', [{ role: 'user', content: 'x' }], o); let r = await g.next(); while (!r.done) { s += r.value; r = await g.next(); } return { s, duoc: r.value }; };

test('model chính trả lời: có số token thật, gửi mức suy luận thấp', async () => {
  let d: any; assert.equal(await hoi('gpt-a', { khiXong: (x: any) => { d = x; } }), 'xin chào');
  assert.equal(d.vao, 1000); assert.equal(d.ra, 10); assert.ok(d.usd > 0); assert.equal(goi[0].reasoning_effort, 'low');
  assert.deepEqual(con(), ['gpt-a', 'gpt-b']);
});

test('cổng lỗi: model nghỉ ngay; cổng gửi khung rỗng mà không có chữ: quá hạn thì bỏ, hai lần liền mới nghỉ', async () => {
  kieu['gpt-a'] = 'loi'; await assert.rejects(hoi('gpt-a')); assert.deepEqual(con(), ['gpt-b']); assert.deepEqual(con(Date.now() + 61_000), ['gpt-a', 'gpt-b']);
  C.xoaNghi(); kieu['gpt-a'] = 'im';
  await assert.rejects(hoi('gpt-a'), /quá hạn chờ chữ đầu/); assert.deepEqual(con(), ['gpt-a', 'gpt-b']);
  await assert.rejects(hoi('gpt-a'), /quá hạn/); assert.deepEqual(con(), ['gpt-b']);
  await new Promise((z) => setTimeout(z, 20)); assert.equal(ngat, 2, 'lời gọi treo phải bị ngắt, không chạy tiếp');
});

test('trả lời trống là lỗi; khách đóng trang thì không phạt model', async () => {
  kieu['gpt-a'] = 'trong'; await assert.rejects(hoi('gpt-a'), /trống/);
  C.xoaNghi(); kieu['gpt-a'] = 'im'; const c = new AbortController(); const p = hoi('gpt-a', { signal: c.signal }); setTimeout(() => c.abort(), 20);
  await assert.rejects(p); assert.deepEqual(con(), ['gpt-a', 'gpt-b']);
});

test('chuỗi: model chính hỏng thì sang model lùi trong cùng lượt; gãy giữa chừng thì giữ phần đã có, không trả lời hai lần', async () => {
  kieu['gpt-a'] = 'loi'; assert.deepEqual(await ca(), { s: 'xin chào', duoc: true }); assert.deepEqual(goi.map((g) => g.model), ['gpt-a', 'gpt-b']);
  goi.length = 0; await ca(); assert.deepEqual(goi.map((g) => g.model), ['gpt-b'], 'model vừa hỏng đang nghỉ');
  C.xoaNghi(); goi.length = 0; kieu['gpt-a'] = 'gay'; let d: any; assert.deepEqual(await ca({ khiXong: (x: any) => { d = x; } }), { s: 'xin chào', duoc: true }); assert.equal(goi.length, 1); assert.ok(d.ra > 0);
});

test('cổng báo quá nhanh (429): bỏ cả nhóm model đó, không thử thêm model cùng nhóm; hết đường thì báo để nơi gọi lùi tiếp', async () => {
  kieu['gpt-a'] = 'cham429'; assert.deepEqual(await ca(), { s: '', duoc: false }); assert.deepEqual(goi.map((g) => g.model), ['gpt-a']);
});

// ─── Chống spam ───
let userId: number | undefined; const giu: Array<() => void> = []; let treo = false; let duong!: express.Router;
const dung = () => {
  K.datLaiChongSpam(); const r = express.Router();
  r.post('/chat', (req, _r, n) => { (req as any).userId = userId; n(); }, ...K.chongSpamKhach(), (_q, s) => { if (treo) giu.push(() => { s.json({ ok: 1 }); }); else s.json({ ok: 1 }); }); duong = r;
};
const app = express(); app.set('trust proxy', true); app.use(express.json()); app.use((q, s, n) => duong(q, s, n)); dung();
const sv = app.listen(0, '127.0.0.1'); await new Promise((z) => sv.once('listening', z)); after(() => { sv.closeAllConnections(); sv.close(); });
const gui = (ip: string, sessionId: string, message = Math.random().toString(), h: Record<string, string> = {}) => fetch(`http://127.0.0.1:${(sv.address() as AddressInfo).port}/chat`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip, ...h }, body: JSON.stringify({ sessionId, message }) });

test('một lớp học chung một IP, mỗi người một phiên: không ai bị chặn', async () => {
  dung(); userId = undefined;
  for (let i = 0; i < 120; i++) assert.equal((await gui('1.1.1.1', `sv-${i % 40}`)).status, 200, `câu ${i}`);
});

test('một người dội liên tục thì bị chặn phút đó, câu báo đúng ngôn ngữ; người cùng mạng không bị lây; đăng nhập thì không bị đếm', async () => {
  dung(); let r!: Response; for (let i = 0; i < 21; i++) r = await gui('2.2.2.2', 'mot-nguoi');
  assert.equal(r.status, 429); const j: any = await r.json(); assert.equal(j.code, 'GUEST_LIMIT_MINUTE'); assert.match(j.message, /đợi khoảng một phút/);
  assert.match(((await (await gui('2.2.2.2', 'mot-nguoi', 'x', { 'accept-language': 'en-US' })).json()) as any).message, /wait about a minute/);
  assert.equal((await gui('2.2.2.2', 'nguoi-khac')).status, 200);
  userId = 9; for (let i = 0; i < 30; i++) assert.equal((await gui('2.2.2.2', 'mot-nguoi')).status, 200); userId = undefined;
});

test('đổi mã phiên liên tục không lách được trần IP; IPv6 tính theo khối /64', async () => {
  process.env.CHAT_KHACH_IP_PHUT = '10'; dung();
  try { let n = 0; for (let i = 0; i < 15; i++) if ((await gui(`2001:db8:1:2::${i + 1}`, `s${i}`)).status === 429) n++; assert.equal(n, 5); } finally { delete process.env.CHAT_KHACH_IP_PHUT; }
  assert.equal(K.thungIp('2001:db8:1:2:aaaa::1'), K.thungIp('2001:0db8:0001:0002::ffff')); assert.notEqual(K.thungIp('2001:db8:1:3::1'), K.thungIp('2001:db8:1:2::1')); assert.equal(K.thungIp('9.9.9.9'), '9.9.9.9');
});

test('gửi lại đúng câu đang được trả lời: lượt trùng bị từ chối; trả lời xong thì hỏi lại được', async () => {
  dung(); treo = true; const a = gui('3.3.3.3', 's', 'CCU là gì'); while (!giu.length) await new Promise((z) => setTimeout(z, 5));
  assert.equal(((await (await gui('3.3.3.3', 's', 'CCU là gì')).json()) as any).code, 'GUEST_LIMIT_DUPLICATE');
  const b = gui('3.3.3.3', 's2', 'CCU là gì'); while (giu.length < 2) await new Promise((z) => setTimeout(z, 5)); // người khác hỏi cùng câu thì được
  treo = false; giu.splice(0).forEach((f) => f()); assert.equal((await a).status, 200); assert.equal((await b).status, 200);
  await new Promise((z) => setTimeout(z, 20)); assert.equal((await gui('3.3.3.3', 's', 'CCU là gì')).status, 200);
});

test('đua hai cổng mặc định tắt, chỉ bật khi đặt biến', () => { delete process.env.CHAT_FREE_DUA_MS; assert.equal(F.duaSauMs(), 0); process.env.CHAT_FREE_DUA_MS = ''; assert.equal(F.duaSauMs(), 0); process.env.CHAT_FREE_DUA_MS = '4500'; assert.equal(F.duaSauMs(), 4500); delete process.env.CHAT_FREE_DUA_MS; });
