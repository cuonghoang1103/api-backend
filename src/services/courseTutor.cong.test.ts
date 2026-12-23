/** Gia sư bài học chạy TRỌN đường đi với cổng AI giả ở 127.0.0.1 và kho dữ liệu giả trong RAM. Không ra mạng, không cần Postgres. */
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import test, { after, beforeEach } from 'node:test';

type Kieu = 'du' | 'cham' | 'loi' | 'tran' | 'cut' | 'tiengAnh';
const goi: any[] = []; let kieu: Kieu = 'du'; let dangChay = 0; let dinh = 0;
const DAI = 'Đây là câu trả lời mẫu đủ dài để vượt qua ngưỡng tám mươi ký tự của máy chủ khi lưu câu trả lời dùng chung. ';
const cong = http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => { b += d; });
  q.on('end', async () => {
    const j = JSON.parse(b); goi.push(j); dinh = Math.max(dinh, ++dangChay);
    await new Promise((z) => setTimeout(z, kieu === 'cham' ? 40 : 1)); dangChay--;
    if (kieu === 'loi') { r.writeHead(400, { 'content-type': 'application/json' }); r.end('{"error":{"message":"hỏng"}}'); return; }
    const claude = q.url!.includes('/messages'); const text = kieu === 'tiengAnh' ? 'This answer is entirely in English although the reader asked for Vietnamese. '.repeat(4) : DAI + goi.length;
    const ly = kieu === 'tran' ? (claude ? 'max_tokens' : 'length') : claude ? 'end_turn' : 'stop';
    if (!j.stream) {
      r.writeHead(200, { 'content-type': 'application/json' });
      r.end(JSON.stringify(claude ? { content: [{ type: 'text', text }], stop_reason: ly, usage: { input_tokens: 1000, output_tokens: 50 } }
        : { choices: [{ message: { content: text }, finish_reason: ly }], usage: { prompt_tokens: 1000, completion_tokens: 50 } })); return;
    }
    r.writeHead(200, { 'content-type': 'text/event-stream' });
    const gui = (o: unknown) => r.write(`data: ${JSON.stringify(o)}\n\n`);
    if (claude) {
      gui({ type: 'message_start', message: { usage: { input_tokens: 1000 } } }); gui({ type: 'content_block_delta', delta: { type: 'text_delta', text } });
      if (kieu !== 'cut') gui({ type: 'message_delta', delta: { stop_reason: ly }, usage: { output_tokens: 50 } });
    } else {
      gui({ choices: [{ delta: { content: text } }] });
      if (kieu !== 'cut') gui({ choices: [{ delta: {}, finish_reason: ly }], usage: { prompt_tokens: 1000, completion_tokens: 50 } });
    }
    r.end();
  });
});
await new Promise<void>((z) => { cong.listen(0, '127.0.0.1', () => z()); });
for (const k of Object.keys(process.env)) if (/LLM|GATEWAY|ANTHROPIC|RAMBO|OPENAI|INTERVIEW_DAILY/.test(k)) delete process.env[k];
Object.assign(process.env, {
  LLM_GATEWAY_BASE_URL: `http://127.0.0.1:${(cong.address() as AddressInfo).port}/v1`, LLM_GATEWAY_API_KEY: 'sk-gia', RAMBO_BAT: '0', LLM_DAILY_COST_HARD_USD: '0', LLM_DAILY_COST_SOFT_USD: '0',
});
const thatFetch = globalThis.fetch;
globalThis.fetch = ((u: string, o: RequestInit) => { if (!String(u).startsWith('http://127.0.0.1:')) throw new Error(`Test không được ra mạng: ${u}`); return thatFetch(u, o); }) as typeof fetch;

const { prisma } = await import('../config/database.js');
const cache = new Map<string, string>(); let daDung = 0; let bai: any; let chiTiet: any; let phuDe: any; let nop: any;
const khoaKho = (d: any) => JSON.stringify([d.lessonId, d.cacheKey, d.lang]);
const gia: Record<string, unknown> = {
  lesson: { findUnique: async () => bai }, lessonDetail: { findUnique: async () => chiTiet }, lessonOwnTranscript: { findUnique: async () => phuDe }, lessonTranscript: { findUnique: async () => null },
  lessonQuizAttempt: { findFirst: async () => nop },
  lessonAiAnswer: {
    findUnique: async ({ where: { lessonId_cacheKey_lang: w } }: any) => { const a = cache.get(khoaKho(w)); return a ? { answer: a } : null; },
    updateMany: async () => ({ count: 0 }), create: async ({ data }: any) => { if (cache.has(khoaKho(data))) throw new Error('P2002'); cache.set(khoaKho(data), data.answer); },
  },
  interviewLLMCallLog: { aggregate: async () => ({ _sum: { inputTokens: daDung, outputTokens: 0, costUsd: 0 } }), create: async ({ data }: any) => { daDung += (data.inputTokens ?? 0) + (data.outputTokens ?? 0); return {}; } },
  cvLLMCallLog: { aggregate: async () => ({ _sum: { costUsd: 0 } }) },
  user: { findUnique: async ({ where }: any) => ({ id: where.id, isPro: true, proExpiresAt: null, roles: [] }) },
};
for (const [k, v] of Object.entries(gia)) Object.defineProperty(prisma, k, { value: v, configurable: true });
const S = await import('./courseTutor.service.js');
const { cauSlide, CHIP_BAI, CHIP_VIDEO } = await import('./courseTutor.cauMau.js');
const { dangGiu } = await import('./llm/giuCho.js');

const BAI = (content = '<p>Nội dung bài</p>', lessonType = 'DOCUMENT', details: unknown = null) =>
  ({ id: 7, title: 'Bài', content, lessonType, details, section: { title: 'C', course: { courseCode: 'SE1', title: 'K', slug: 'k', instructorId: 99 } } });
beforeEach(() => { goi.length = 0; cache.clear(); daDung = 0; dinh = 0; kieu = 'du'; bai = BAI(); chiTiet = {}; phuDe = null; nop = null; });
after(() => { cong.closeAllConnections(); cong.close(); globalThis.fetch = thatFetch; });
const hoi = (o: Record<string, unknown>) => S.streamCourseTutor(7, { userId: 1, question: 'câu gì đó', ...o }, () => {});
const nghi = () => new Promise((z) => setTimeout(z, 15));

const CHIP = { question: CHIP_BAI.start[0], cacheKey: 'start' };
const prompt = () => JSON.stringify(goi.at(-1).messages);

test('câu cụt không vào cache và không vào Câu hỏi thường gặp; người hỏi vẫn nhận được', async () => {
  for (const k of ['tran', 'cut'] as const) {
    kieu = k; const r = await hoi(CHIP); await nghi(); assert.equal(cache.size, 0, k); assert.equal(r.mucLuu, 'khong', k); assert.ok(r.answer.includes(DAI.trim()));
  }
  kieu = 'tran'; const r = await S.askCourseTutor(7, { userId: 1, ...CHIP }); await nghi(); assert.equal(cache.size, 0); assert.equal(r.mucLuu, 'khong');
  kieu = 'du'; assert.equal((await hoi(CHIP)).mucLuu, 'de'); await nghi(); assert.equal(cache.size, 1);
});

test('xin tiếng Việt mà ra tiếng Anh thì không lưu, trừ khoá ngoại ngữ', async () => {
  kieu = 'tiengAnh'; await hoi(CHIP); await nghi(); assert.equal(cache.size, 0);
  bai.section.course.courseCode = 'ENT104'; await hoi(CHIP); await nghi(); assert.equal(cache.size, 1);
});

test('phòng video: đổi video, phụ đề hoặc mục lục là hỏi mới; không đổi thì dùng lại', async () => {
  const dat = (videoUrl: string, vi: string, ten = 'Mở') => { chiTiet = { videoUrlVi: videoUrl }; phuDe = { videoUrl, cues: [{ t: 0, vi }], parts: [{ t: 0, ten }], soCau: 1 }; };
  const q = { question: CHIP_VIDEO.video_tomtat[0], cacheKey: 'video_tomtat', phongVideo: true, videoTrack: 'VI' };
  const lai = async (o: Record<string, unknown> = q) => { const r = await hoi(o); await nghi(); return r.cached; };
  dat('v1', 'một'); assert.equal(await lai(), false); assert.equal(await lai(), true);
  dat('v1', 'hai'); assert.equal(await lai(), false); dat('v2', 'hai'); assert.equal(await lai(), false); dat('v2', 'hai', 'Khác'); assert.equal(await lai(), false); assert.equal(await lai(), true);
  phuDe = null; const c = { ...CHIP, phongVideo: true, videoTrack: 'VI' }; assert.equal(await lai(c), false); assert.equal(await lai(c), true);
  dat('v2', 'hai'); assert.equal(await lai(c), false, 'câu soạn lúc chưa có phụ đề không được phát lại');
});

test('quiz chưa nộp: slide và phụ đề không đưa đáp án vào prompt; đã nộp thì có', async () => {
  const slide = '<div class="anh-slide"><img src="x" alt="B1 slide 1: T1" /><p class="chu-thich">📑 <strong>B1</strong> · slide 1/9 — T1</p></div><div class="ml-vi giang"><p>giảng <details><summary>Đáp án</summary>DAPANMAT</details> hết</p></div>';
  const quizData = { questions: [{ id: 'q1', question: 'Thủ đô?', options: ['Huế', 'Hà Nội'], correctIndexes: [1], explanation: 'GIAITHICHMAT' }] };
  bai = BAI(slide, 'QUIZ', { teachingNotes: null, quizData }); chiTiet = { videoUrlVi: 'v1' }; phuDe = { videoUrl: 'v1', cues: [{ t: 0, vi: 'LOIGIANGMAT' }], parts: [], soCau: 1 };
  const hoiSlide = { question: cauSlide({ bo: 'B1', so: 1, tong: 9, ten: 'T1' }), cacheKey: 'slide:1:B1', slide: { bo: 'B1', so: 1 } }; const xem = { question: 'câu 1?', phongVideo: true, videoTrack: 'VI' };
  await hoi(hoiSlide); assert.match(prompt(), /giảng/); assert.doesNotMatch(prompt(), /(?:DAPAN|GIAITHICH|LOIGIANG)MAT/);
  await hoi(xem); assert.doesNotMatch(prompt(), /(?:DAPAN|GIAITHICH|LOIGIANG)MAT/);
  const { vanTayDe } = await import('./course/nopQuiz.js'); nop = { submittedAt: new Date(), deHash: vanTayDe(quizData) };
  await hoi({ ...hoiSlide, refresh: true }); assert.match(prompt(), /DAPANMAT/); await hoi(xem); assert.match(prompt(), /LOIGIANGMAT/);
});

test('hạn mức: còn ít token mà gửi nhiều lượt cùng lúc thì chỉ một lượt chạy, các lượt khác báo hết hạn mức', async () => {
  daDung = 999_000; kieu = 'cham';
  const kq = await Promise.allSettled(Array.from({ length: 40 }, (_, i) => hoi({ question: `câu ${i}` })));
  assert.equal(kq.filter((x) => x.status === 'fulfilled').length, 1); assert.equal(goi.length, 1);
  assert.match(String((kq.find((x) => x.status === 'rejected') as PromiseRejectedResult).reason.message), /hạn mức/);
});

test('hạn mức còn nhiều: 12 lượt cùng lúc đều được trả lời, mỗi lúc tối đa 3 lượt', async () => {
  kieu = 'cham'; await Promise.all(Array.from({ length: 12 }, (_, i) => hoi({ question: `câu ${i}` })));
  assert.equal(goi.length, 12); assert.equal(dinh, 3); assert.equal(dangGiu(1), 0);
});

test('lượt lỗi trả chỗ; lượt trúng cache không giữ chỗ', async () => {
  const q = { userId: 3, question: CHIP_BAI.start[0], cacheKey: 'start' };
  await hoi(q); await nghi(); assert.equal((await hoi(q)).cached, true); assert.equal(dangGiu(3), 0);
  kieu = 'loi'; await assert.rejects(hoi({ userId: 2 })); assert.equal(dangGiu(2), 0);
});
