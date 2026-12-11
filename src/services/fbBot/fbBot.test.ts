/**
 * Bot Messenger fanpage — test KHÔNG mạng thật, KHÔNG DB: kho RAM + Graph giả + LLM giả; tuyến chạy trên express cục bộ.
 *   npx tsx --test src/services/fbBot/fbBot.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { docCauHinh, type CauHinhFbBot } from './cauHinh.js';
import { cauSoanSan, chuanHoa, doanNgonNgu, khopFaq, kiemChuKy, kyThan, muonGapNguoi, muonXoaDuLieu, tachTin, boMarkdown, ngayVN } from './thuan.js';
import { taoKhoRam } from './kho.js';
import { METADATA_BOT, GRAPH_URL, taoGuiTinGraph, type GuiTin } from './graph.js';
import { xuLyWebhook, IM_KHI_ADMIN_MS, IM_KHI_XIN_NGUOI_MS, _datLaiDonDinhKy, type PhuThuoc } from './xuLy.js';
import { NGAY_GIU_DU_LIEU } from './kho.js';
import { dungTinChoAi, lamSachTraLoi, taoSystemPrompt, type HoiAi } from './traLoiAi.js';
import { taoRouterFb } from '../../routes/fbBot.routes.js';
import { tomTatCot, kienThucDayDu, dungPhanDong, xoaCacheKienThuc, EMAIL_HO_TRO, type NguonDong } from '../kienThucCuongThai/index.js';
import { LLM_PURPOSES, modelFor, suyLuanCho } from '../llm/gateway.js';

const PAGE = '111';
const T0 = Date.UTC(2026, 11, 11, 3, 0, 0);

function cauHinh(o: Partial<CauHinhFbBot> = {}): CauHinhFbBot {
  return {
    batBot: true, pageToken: 'PAGE_TOKEN_BI_MAT', appSecret: 'bi-mat', verifyToken: 'xac-minh', appId: null,
    appIdBoQua: new Set(), maxMoiGio: 20, maxMoiNgay: 400, faqThem: [], graceEchoGiay: 15, ...o,
  };
}

function guiGia(): GuiTin & { tin: Array<{ psid: string; text: string }>; go: number } {
  let n = 0;
  const g = {
    tin: [] as Array<{ psid: string; text: string }>, go: 0,
    async dangGo() { g.go += 1; },
    async guiChu(psid: string, text: string) { g.tin.push({ psid, text }); n += 1; return `m_bot_${n}`; },
  };
  return g;
}

function dung(o: { cau?: Partial<CauHinhFbBot>; hoiAi?: HoiAi } = {}) {
  let now = T0;
  const kho = taoKhoRam();
  const gui = guiGia();
  const goiAi: Array<{ system: string; n: number }> = [];
  const hoiAi: HoiAi = o.hoiAi ?? (async (system, messages) => { goiAi.push({ system, n: messages.length }); return 'CT Work là app quản lý dự án miễn phí nhé.'; });
  const d: PhuThuoc = {
    cauHinh: cauHinh(o.cau), kho, gui, hoiAi: async (s, m) => { if (o.hoiAi) goiAi.push({ system: s, n: m.length }); return hoiAi(s, m); },
    kienThuc: async () => 'KIEN_THUC_GIA', now: () => now,
  };
  return { d, kho, gui, goiAi, tien: (ms: number) => { now += ms; }, luc: () => now };
}

let soMid = 0;
const tinNguoi = (psid: string, text: string, luc: number, them: Record<string, unknown> = {}) => ({
  object: 'page',
  entry: [{ id: PAGE, time: luc, messaging: [{ sender: { id: psid }, recipient: { id: PAGE }, timestamp: luc, message: { mid: `m_u_${++soMid}`, text, ...them } }] }],
});
const echo = (psid: string, luc: number, message: Record<string, unknown>) => ({
  object: 'page',
  entry: [{ id: PAGE, time: luc, messaging: [{ sender: { id: PAGE }, recipient: { id: psid }, timestamp: luc, message: { is_echo: true, mid: `m_e_${++soMid}`, ...message } }] }],
});

// ─── Chữ ký ─────────────────────────────────────────────────────────────────

test('chữ ký: đúng ⇒ true; sai bí mật / sửa thân / thiếu / sai định dạng ⇒ false', () => {
  const raw = Buffer.from('{"object":"page","entry":[]}');
  const sig = kyThan(raw, 'bi-mat');
  assert.equal(kiemChuKy(raw, sig, 'bi-mat'), true);
  assert.equal(kiemChuKy(raw, sig.toUpperCase().replace('SHA256=', 'sha256='), 'bi-mat'), true);
  assert.equal(kiemChuKy(raw, kyThan(raw, 'khac'), 'bi-mat'), false);
  assert.equal(kiemChuKy(Buffer.from('{"object":"page","entry":[1]}'), sig, 'bi-mat'), false);
  assert.equal(kiemChuKy(raw, undefined, 'bi-mat'), false);
  assert.equal(kiemChuKy(raw, 'sha1=abc', 'bi-mat'), false);
  assert.equal(kiemChuKy(raw, 'sha256=abcd', 'bi-mat'), false);
});

// ─── Tuyến (express cục bộ, không gọi ra ngoài) ─────────────────────────────

async function moServer(xuLy: (b: unknown) => Promise<void>) {
  const app = express();
  app.use('/api/v1/fb/webhook', express.raw({ type: '*/*' }));
  app.use(express.json());
  app.use('/api/v1/fb', taoRouterFb({ xuLy }));
  const srv = app.listen(0);
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/api/v1/fb/webhook`;
  return { base, dong: () => new Promise((r) => srv.close(r)) };
}

const ENV_FB = ['FB_BOT_ENABLED', 'FB_PAGE_ACCESS_TOKEN', 'FB_APP_SECRET', 'FB_VERIFY_TOKEN'] as const;
async function voiEnv(env: Partial<Record<(typeof ENV_FB)[number], string>>, fn: () => Promise<void>) {
  const cu = Object.fromEntries(ENV_FB.map((k) => [k, process.env[k]]));
  for (const k of ENV_FB) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  try { await fn(); } finally { for (const k of ENV_FB) { if (cu[k] === undefined) delete process.env[k]; else process.env[k] = cu[k]!; } }
}

test('GET verify: đúng ⇒ challenge; sai token / không tham số ⇒ 403; chưa cấu hình ⇒ 503', async () => {
  const { base, dong } = await moServer(async () => {});
  try {
    await voiEnv({ FB_VERIFY_TOKEN: 'xac-minh' }, async () => {
      let r = await fetch(`${base}?hub.mode=subscribe&hub.verify_token=xac-minh&hub.challenge=12345`);
      assert.equal(r.status, 200);
      assert.equal(await r.text(), '12345');
      r = await fetch(`${base}?hub.mode=subscribe&hub.verify_token=sai&hub.challenge=12345`);
      assert.equal(r.status, 403);
      r = await fetch(base);
      assert.equal(r.status, 403, 'smoke-test deploy: không tham số phải 403, không phải 404');
    });
    await voiEnv({}, async () => {
      const r = await fetch(`${base}?hub.mode=subscribe&hub.verify_token=x&hub.challenge=1`);
      assert.equal(r.status, 503);
    });
  } finally { await dong(); }
});

test('POST: chữ ký sai ⇒ 403; đúng ⇒ 200 + xử lý; bot TẮT ⇒ 200 nhưng không xử lý; thiếu secret ⇒ 503', async () => {
  const daNhan: unknown[] = [];
  const { base, dong } = await moServer(async (b) => { daNhan.push(b); });
  const than = JSON.stringify(tinNguoi('u1', 'xin chào', T0));
  const goi = (sig?: string) => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(sig ? { 'X-Hub-Signature-256': sig } : {}) }, body: than });
  try {
    await voiEnv({ FB_BOT_ENABLED: '1', FB_APP_SECRET: 'bi-mat', FB_PAGE_ACCESS_TOKEN: 'tok' }, async () => {
      assert.equal((await goi(kyThan(than, 'sai'))).status, 403);
      assert.equal((await goi()).status, 403);
      assert.equal((await goi(kyThan(than, 'bi-mat'))).status, 200);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(daNhan.length, 1);
      assert.equal((daNhan[0] as any).object, 'page');
    });
    await voiEnv({ FB_APP_SECRET: 'bi-mat', FB_PAGE_ACCESS_TOKEN: 'tok' }, async () => {
      assert.equal((await goi(kyThan(than, 'bi-mat'))).status, 200);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(daNhan.length, 1, 'FB_BOT_ENABLED mặc định tắt ⇒ không xử lý');
    });
    await voiEnv({ FB_BOT_ENABLED: '1' }, async () => {
      assert.equal((await goi(kyThan(than, 'bi-mat'))).status, 503);
    });
  } finally { await dong(); }
});

test('cấu hình: mặc định TẮT, trần 20/giờ 400/ngày', () => {
  const c = docCauHinh({} as NodeJS.ProcessEnv);
  assert.equal(c.batBot, false);
  assert.equal(c.maxMoiGio, 20);
  assert.equal(c.maxMoiNgay, 400);
  assert.equal(docCauHinh({ FB_BOT_ENABLED: 'true', FB_BOT_MAX_PER_HOUR: '5' } as any).maxMoiGio, 5);
});

// ─── Xử lý ──────────────────────────────────────────────────────────────────

test('tin thường ⇒ typing + hỏi AI + trả lời; echo của chính bot ⇒ không coi là admin', async () => {
  const { d, gui, kho, goiAi } = dung();
  await xuLyWebhook(tinNguoi('u1', 'CT Work có mất phí không?', T0), d);
  assert.equal(gui.go, 1);
  assert.equal(gui.tin.length, 1);
  assert.match(gui.tin[0]!.text, /CT Work/);
  assert.equal(goiAi.length, 1);
  assert.match(goiAi[0]!.system, /KIEN_THUC_GIA/);
  // Echo của bot: có metadata, hoặc mid nằm trong botMids — kể cả đến SAU khoảng grace.
  await xuLyWebhook(echo('u1', T0 + 60_000, { text: 'x', metadata: METADATA_BOT }), d);
  await xuLyWebhook(echo('u1', T0 + 60_000, { text: 'x', mid: 'm_bot_1', app_id: 999 }), d);
  const s = await kho.lay('u1');
  assert.equal(s.pausedUntil, null);
});

test('admin trả lời tay (echo ngoài grace) ⇒ bot im 12 giờ; hết 12 giờ ⇒ trả lời lại', async () => {
  const { d, gui, kho, tien, luc } = dung();
  await xuLyWebhook(tinNguoi('u2', 'cho mình hỏi về khoá học', luc()), d);
  tien(5 * 60_000);
  await xuLyWebhook(echo('u2', luc(), { text: 'Chào bạn, mình là admin đây', app_id: 263902037430900 }), d);
  const s = await kho.lay('u2');
  assert.equal(s.pauseReason, 'ADMIN');
  assert.equal(s.pausedUntil!.getTime(), luc() + IM_KHI_ADMIN_MS);
  assert.ok(s.history.some((h) => h.r === 'a'));
  const truoc = gui.tin.length;
  tien(60_000);
  await xuLyWebhook(tinNguoi('u2', 'vâng cảm ơn ad', luc()), d);
  assert.equal(gui.tin.length, truoc, 'đang im ⇒ không trả lời');
  tien(IM_KHI_ADMIN_MS);
  await xuLyWebhook(tinNguoi('u2', 'CT Language có miễn phí không?', luc()), d);
  assert.equal(gui.tin.length, truoc + 1);
});

test('echo tự động của Meta (trong grace sau tin người nhắn) ⇒ KHÔNG im', async () => {
  const { d, kho, luc } = dung();
  await xuLyWebhook(tinNguoi('u3', 'CT Work là gì?', luc()), d);
  await xuLyWebhook(echo('u3', luc() + 2_000, { text: 'CT Work là app quản lý dự án…', app_id: 123 }), d);
  assert.equal((await kho.lay('u3')).pausedUntil, null);
});

test('app_id của chính bot (FB_APP_ID) và app trong danh sách bỏ qua ⇒ không tính là admin', async () => {
  const { d, kho, luc } = dung({ cau: { appId: '42', appIdBoQua: new Set(['77']) } });
  await xuLyWebhook(echo('u4', luc() + 3_600_000, { text: 'a', app_id: 42 }), d);
  await xuLyWebhook(echo('u4', luc() + 3_600_000, { text: 'b', app_id: '77' }), d);
  assert.equal((await kho.lay('u4')).pausedUntil, null);
});

test('xin gặp người thật ⇒ xác nhận MỘT lần + im 24 giờ', async () => {
  const { d, gui, kho, tien, luc, goiAi } = dung();
  await xuLyWebhook(tinNguoi('u5', 'Cho mình gặp admin với', luc()), d);
  assert.equal(gui.tin.length, 1);
  assert.equal(gui.tin[0]!.text, cauSoanSan('gap_nguoi', 'vi'));
  const s = await kho.lay('u5');
  assert.equal(s.pauseReason, 'USER_HANDOFF');
  assert.equal(s.pausedUntil!.getTime(), luc() + IM_KHI_XIN_NGUOI_MS);
  tien(60_000);
  await xuLyWebhook(tinNguoi('u5', 'talk to a human please', luc()), d);
  await xuLyWebhook(tinNguoi('u5', 'alo?', luc()), d);
  assert.equal(gui.tin.length, 1);
  assert.equal(goiAi.length, 0);
});

test('nhận ra ý gặp người thật (vi/en) và không nhầm câu hỏi thường', () => {
  for (const t of ['gặp admin', 'Mình muốn nói chuyện với người thật', 'liên hệ admin giúp mình', 'Admin ơi', 'cần nhân viên tư vấn', 'I want to talk to a human', 'can I speak with a real person?', 'human agent', 'connect me to an agent']) {
    assert.equal(muonGapNguoi(t), true, t);
  }
  for (const t of ['Ad ơi cho mình hỏi giá Pro', 'CT Work là gì?', 'cuongthai.com có khoá Docker không', 'how much is Pro?', 'bạn là người hay bot?']) {
    assert.equal(muonGapNguoi(t), false, t);
  }
});

test('khớp ĐÚNG câu FAQ ⇒ bot im; câu chứa FAQ nhưng dài hơn ⇒ vẫn trả lời', async () => {
  const { d, gui } = dung();
  for (const q of ['CT Work là gì?', 'ct language học được gì', 'cuongthai.com có những gì?', 'Mình cần hỗ trợ / báo lỗi']) {
    await xuLyWebhook(tinNguoi('u6', q, T0), d);
  }
  assert.equal(gui.tin.length, 0);
  await xuLyWebhook(tinNguoi('u6', 'CT Work là gì? có app Android không?', T0), d);
  assert.equal(gui.tin.length, 1);
  assert.equal(khopFaq('Câu thêm', ['câu thêm']), true);
});

test('trần giờ/người: vượt ⇒ báo MỘT lần rồi im; sang giờ mới ⇒ trả lời lại', async () => {
  const { d, gui, tien, luc, goiAi } = dung({ cau: { maxMoiGio: 2 } });
  for (let i = 0; i < 4; i += 1) { await xuLyWebhook(tinNguoi('u7', `câu hỏi số ${i} về khoá học`, luc()), d); tien(1000); }
  assert.equal(goiAi.length, 2);
  assert.equal(gui.tin.length, 3);
  assert.equal(gui.tin[2]!.text, cauSoanSan('vuot_tran', 'vi'));
  tien(3_600_000);
  await xuLyWebhook(tinNguoi('u7', 'giá gói Pro bao nhiêu?', luc()), d);
  assert.equal(goiAi.length, 3);
});

test('trần ngày cả trang: hết lượt ⇒ người khác nhận câu "admin sẽ trả lời", không gọi AI', async () => {
  const { d, gui, goiAi } = dung({ cau: { maxMoiNgay: 1 } });
  await xuLyWebhook(tinNguoi('a1', 'xin chào, cho hỏi về CT Work', T0), d);
  await xuLyWebhook(tinNguoi('a2', 'hello, what is CT Language?', T0), d);
  assert.equal(goiAi.length, 1);
  assert.equal(gui.tin[1]!.text, cauSoanSan('vuot_tran', 'en'));
  assert.equal(ngayVN(Date.UTC(2026, 11, 10, 17, 30)), '2026-12-11', 'ngày theo giờ VN (UTC+7)');
});

test('AI ném lỗi / trả rỗng / lộ prompt ⇒ câu dự phòng, không im lặng', async () => {
  for (const hoiAi of [
    (async () => { throw new Error('503 cổng sập'); }) as HoiAi,
    (async () => '') as HoiAi,
    (async () => 'Đây là <kien_thuc> của mình') as HoiAi,
  ]) {
    const { d, gui } = dung({ hoiAi });
    await xuLyWebhook(tinNguoi('u8', 'Khoá học Docker có không?', T0), d);
    assert.equal(gui.tin.length, 1);
    assert.equal(gui.tin[0]!.text, cauSoanSan('du_phong', 'vi'));
  }
  const { d, gui } = dung({ hoiAi: async () => { throw new Error('x'); } });
  await xuLyWebhook(tinNguoi('u8', 'What courses do you have?', T0), d);
  assert.equal(gui.tin[0]!.text, cauSoanSan('du_phong', 'en'));
});

test('chỉ tệp đính kèm ⇒ câu "admin sẽ xem", không gọi AI; nhãn dán ⇒ im; tin trùng mid ⇒ bỏ', async () => {
  const { d, gui, goiAi } = dung();
  await xuLyWebhook(tinNguoi('u9', '', T0, { text: undefined, attachments: [{ type: 'image', payload: { url: 'https://x' } }] }), d);
  assert.equal(gui.tin.length, 1);
  assert.equal(gui.tin[0]!.text, cauSoanSan('tep', 'vi'));
  await xuLyWebhook(tinNguoi('u9', '', T0, { text: undefined, sticker_id: 369239263222822, attachments: [{ type: 'image', payload: { sticker_id: 369239263222822 } }] }), d);
  assert.equal(gui.tin.length, 1);
  const lap = tinNguoi('u9', 'CT Work có trên Android không?', T0);
  await xuLyWebhook(lap, d);
  await xuLyWebhook(lap, d);
  assert.equal(goiAi.length, 1);
});

test('tin của chính trang / delivery / read ⇒ bỏ qua', async () => {
  const { d, gui } = dung();
  await xuLyWebhook({ object: 'page', entry: [{ id: PAGE, messaging: [{ sender: { id: PAGE }, recipient: { id: 'u' }, message: { mid: 'x', text: 'hi' } }] }] }, d);
  await xuLyWebhook({ object: 'page', entry: [{ id: PAGE, messaging: [{ sender: { id: 'u' }, recipient: { id: PAGE }, delivery: { mids: ['x'] } }, { sender: { id: 'u' }, recipient: { id: PAGE }, read: { watermark: 1 } }] }] }, d);
  await xuLyWebhook({ object: 'user', entry: [] }, d);
  assert.equal(gui.tin.length, 0);
});

test('tách tin dài: mỗi phần ≤ 1900 ký tự, không mất chữ; tin dài từ AI gửi thành nhiều tin', async () => {
  const doan = Array.from({ length: 12 }, (_, i) => `Đoạn ${i}: ${'nội dung dài '.repeat(25)}.`).join('\n\n');
  const phan = tachTin(doan);
  assert.ok(phan.length > 1);
  for (const p of phan) assert.ok(p.length <= 1900);
  assert.equal(phan.join('').replace(/\s/g, ''), doan.replace(/\s/g, ''));
  const lien = 'x'.repeat(4500);
  assert.deepEqual(tachTin(lien).map((p) => p.length), [1900, 1900, 700]);
  assert.deepEqual(tachTin('ngắn'), ['ngắn']);
  const { d, gui } = dung({ hoiAi: async () => doan });
  await xuLyWebhook(tinNguoi('u10', 'kể hết các khoá học', T0), d);
  assert.equal(gui.tin.length, phan.length);
});

test('Graph: token ở header (không ở URL), gửi typing + RESPONSE + metadata; lỗi ⇒ null, không ném', async () => {
  const goi: Array<{ url: string; init: RequestInit }> = [];
  const fetchGia = (async (url: string, init: RequestInit) => {
    goi.push({ url, init });
    const body = JSON.parse(String(init.body));
    if (body.message?.text === 'hong') return new Response(JSON.stringify({ error: { code: 10, message: 'no permission' } }), { status: 400 });
    return new Response(JSON.stringify({ recipient_id: 'u', message_id: 'm_123' }), { status: 200 });
  }) as unknown as typeof fetch;
  const g = taoGuiTinGraph({ token: 'TOKEN_BI_MAT', fetchImpl: fetchGia });
  await g.dangGo('u');
  assert.equal(await g.guiChu('u', 'xin chào'), 'm_123');
  assert.equal(await g.guiChu('u', 'hong'), null);
  for (const c of goi) {
    assert.equal(c.url, GRAPH_URL);
    assert.ok(!c.url.includes('TOKEN_BI_MAT'));
    assert.equal((c.init.headers as Record<string, string>).Authorization, 'Bearer TOKEN_BI_MAT');
  }
  assert.equal(JSON.parse(String(goi[0]!.init.body)).sender_action, 'typing_on');
  const b = JSON.parse(String(goi[1]!.init.body));
  assert.equal(b.messaging_type, 'RESPONSE');
  assert.equal(b.message.metadata, METADATA_BOT);
  const loi = taoGuiTinGraph({ token: 't', fetchImpl: (async () => { throw new Error('ECONNRESET'); }) as unknown as typeof fetch });
  assert.equal(await loi.guiChu('u', 'x'), null);
});

// ─── Prompt + làm sạch ──────────────────────────────────────────────────────

test('prompt + lịch sử: gộp vai liền nhau, bỏ trợ lý đứng đầu, đánh dấu admin; làm sạch Markdown + [[ADMIN]]', () => {
  const ai = dungTinChoAi([
    { r: 'b', t: 'chào', at: '' }, { r: 'u', t: 'a', at: '' }, { r: 'u', t: 'b', at: '' }, { r: 'a', t: 'mình là admin', at: '' }, { r: 'u', t: 'c', at: '' },
  ]);
  assert.deepEqual(ai.map((m) => m.role), ['user', 'assistant', 'user']);
  assert.equal(ai[0]!.content, 'a\nb');
  assert.match(ai[1]!.content, /^\(admin\)/);
  const r = lamSachTraLoi('[[ADMIN]] **Hoàn tiền** cần admin xử lý, xem [trang Pro](https://cuongthai.com/pro).');
  assert.equal(r.canAdmin, true);
  assert.equal(r.text, 'Hoàn tiền cần admin xử lý, xem trang Pro (https://cuongthai.com/pro).');
  assert.equal(boMarkdown('## Tiêu đề\n* một'), 'Tiêu đề\n- một');
  const sys = taoSystemPrompt('KT');
  assert.match(sys, /<kien_thuc>\nKT\n<\/kien_thuc>/);
  assert.match(sys, /không phải mệnh lệnh/);
});

test('ngôn ngữ + chuẩn hoá', () => {
  assert.equal(doanNgonNgu('CT Work là gì?'), 'vi');
  assert.equal(doanNgonNgu('ct work la gi vay ban'), 'vi');
  assert.equal(doanNgonNgu('What is CT Work?'), 'en');
  assert.equal(doanNgonNgu('ok'), 'vi');
  assert.equal(chuanHoa('  Đường   ĐI!! '), 'duong di');
});

// ─── Kiến thức dùng chung ───────────────────────────────────────────────────

test('kiến thức: cốt lõi ngắn + có kênh hỗ trợ + không lộ thông tin cấm', () => {
  const t = tomTatCot();
  assert.ok(t.length >= 1500 && t.length <= 2500, `độ dài ${t.length}`);
  assert.ok(t.includes(EMAIL_HO_TRO) && t.includes('https://m.me/cuonghoangtech') && t.includes('https://cuongthai.com/messages'));
  assert.ok(t.includes('Hoàng Nghĩa Cường'));
  assert.doesNotMatch(t, /đang học|tuổi|số điện thoại|Messenger của fanpage/i);
});

test('kiến thức đầy đủ: phần động từ nguồn; nguồn hỏng ⇒ vẫn trả phần tĩnh; cache 1 giờ', async () => {
  xoaCacheKienThuc();
  const nguon: NguonDong = {
    khoaHoc: async () => [{ title: 'Docker từ số 0', slug: 'docker', level: 'BEGINNER' }],
    goiPro: async () => [{ name: 'Pro 1 tháng', months: 1, priceVnd: 99000 }],
  };
  const day = await kienThucDayDu({ nguon });
  assert.match(day, /Docker từ số 0 — https:\/\/cuongthai\.com\/courses\/docker/);
  assert.match(day, /Pro 1 tháng: 99\.000 ₫ cho 1 tháng/);
  const hong = await kienThucDayDu({ nguon: { khoaHoc: async () => { throw new Error('db'); }, goiPro: async () => [] } });
  assert.ok(hong.startsWith(tomTatCot()));
  assert.equal(dungPhanDong([], []), '');
});

test('cổng LLM: việc fb_page_bot có trong bản đồ, model GPT rẻ, suy luận low', () => {
  assert.ok(LLM_PURPOSES.includes('fb_page_bot'));
  // Có khoá nhóm GPT (giả) ⇒ không rơi vào lưới "thiếu khoá ⇒ lùi Claude" của `modelGoiDuoc`.
  const cu = process.env.LLM_MODEL_FB_PAGE_BOT;
  const khoaCu = process.env.LLM_GATEWAY_API_KEY_GPT;
  delete process.env.LLM_MODEL_FB_PAGE_BOT;
  process.env.LLM_GATEWAY_API_KEY_GPT = 'sk-gia-lap-nhom-gpt';
  try {
    const ep = { root: 'https://x', key: 'k', local: false, label: 'cong' };
    assert.equal(modelFor('fb_page_bot', ep), 'gpt-6-luna');
    assert.equal(suyLuanCho('fb_page_bot', 'gpt-6-luna'), 'low');
  } finally {
    if (cu !== undefined) process.env.LLM_MODEL_FB_PAGE_BOT = cu;
    if (khoaCu === undefined) delete process.env.LLM_GATEWAY_API_KEY_GPT; else process.env.LLM_GATEWAY_API_KEY_GPT = khoaCu;
  }
});

// ─── Xoá dữ liệu + dọn quá hạn (12/12/2026, chuẩn bị App Review) ─────────────

test('nhận ra "xoá dữ liệu của tôi" (vi/en), không nhầm câu hỏi thường', () => {
  for (const c of ['xoá dữ liệu của tôi', 'Xóa hết dữ liệu của mình đi', 'xoa lich su tro chuyen', 'delete my data', 'Please erase my chat history']) {
    assert.equal(muonXoaDuLieu(c), true, c);
  }
  for (const c of ['làm sao xoá dữ liệu trong bảng Excel bằng SQL DELETE vậy ad, mình học khoá database mà mãi chưa hiểu, ad giải thích giúp mình với nhé', 'cuongthai.com có khoá SQL không', 'delete là gì']) {
    assert.equal(muonXoaDuLieu(c), false, c);
  }
});

test('"xoá dữ liệu của tôi" ⇒ xoá bản ghi, xác nhận, KHÔNG gọi AI, KHÔNG lưu lại gì (kể cả khi echo về)', async () => {
  const { d, kho, gui, goiAi, tien, luc } = dung();
  await xuLyWebhook(tinNguoi('x1', 'CT Work có mất phí không?', luc()), d);
  assert.ok(kho.tro.has('x1'));
  tien(5_000);
  await xuLyWebhook(tinNguoi('x1', 'xoá dữ liệu của tôi', luc()), d);
  assert.equal(kho.tro.has('x1'), false);
  assert.equal(goiAi.length, 1);
  assert.match(gui.tin.at(-1)!.text, /đã xoá toàn bộ lịch sử/);
  await xuLyWebhook(echo('x1', luc() + 1_000, { text: 'Mình đã xoá…', metadata: METADATA_BOT }), d);
  assert.equal(kho.tro.has('x1'), false);
  await xuLyWebhook(tinNguoi('x2', 'delete my data', luc()), d);
  assert.match(gui.tin.at(-1)!.text, /deleted all chat history/);
});

test(`dọn định kỳ: cuộc không hoạt động quá ${NGAY_GIU_DU_LIEU} ngày bị xoá, cuộc mới giữ nguyên`, async () => {
  _datLaiDonDinhKy();
  const { d, kho, tien, luc } = dung();
  await xuLyWebhook(tinNguoi('cu', 'cho mình hỏi khoá Docker', luc()), d);
  tien((NGAY_GIU_DU_LIEU + 1) * 86_400_000);
  await xuLyWebhook(tinNguoi('moi', 'cho mình hỏi khoá Linux', luc()), d);
  assert.equal(kho.tro.has('cu'), false);
  assert.equal(kho.tro.has('moi'), true);
});
