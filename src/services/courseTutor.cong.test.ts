/** Gia sư bài học chạy TRỌN đường đi với cổng AI giả ở 127.0.0.1 và kho dữ liệu giả trong RAM. Không ra mạng, không cần Postgres. */
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import test, { after, beforeEach } from 'node:test';

type Kieu = 'du' | 'cham' | 'loi' | 'tran' | 'cut' | 'tiengAnh' | 'treo' | 'im' | 'imBaDau';
const goi: any[] = []; let kieu: Kieu = 'du'; let dangChay = 0; let dinh = 0; let ngat = 0; let luot = 0; const soGhi: any[] = [];
const DAI = 'Đây là câu trả lời mẫu đủ dài để vượt qua ngưỡng tám mươi ký tự của máy chủ khi lưu câu trả lời dùng chung. ';
const cong = http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => { b += d; });
  q.on('end', async () => {
    const j = JSON.parse(b); goi.push(j); const cuaLuot = luot; const luc = kieu === 'imBaDau' ? (goi.length <= 3 ? 'im' : 'du') : kieu; /* chốt ngay: máy bận thì test đã đổi `kieu` trước khi hẹn giờ dưới đây chạy (CONGGIA2412) */ dinh = Math.max(dinh, ++dangChay);
    await new Promise((z) => setTimeout(z, luc === 'cham' ? 40 : 1)); dangChay--;
    r.on('close', () => { if (!r.writableFinished && cuaLuot === luot) ngat++; /* lần ngắt đến muộn của test trước không tính vào test này (TROGIANG2912) */ });
    if (luc === 'im') return;
    if (luc === 'loi') { r.writeHead(400, { 'content-type': 'application/json' }); r.end('{"error":{"message":"hỏng"}}'); return; }
    const claude = q.url!.includes('/messages'); const text = luc === 'tiengAnh' ? 'This answer is entirely in English although the reader asked for Vietnamese. '.repeat(4) : DAI + goi.length;
    const ly = luc === 'tran' ? (claude ? 'max_tokens' : 'length') : claude ? 'end_turn' : 'stop';
    if (!j.stream) {
      r.writeHead(200, { 'content-type': 'application/json' });
      r.end(JSON.stringify(claude ? { content: [{ type: 'text', text }], stop_reason: ly, usage: { input_tokens: 1000, output_tokens: 50 } }
        : { choices: [{ message: { content: text }, finish_reason: ly }], usage: { prompt_tokens: 1000, completion_tokens: 50 } })); return;
    }
    r.writeHead(200, { 'content-type': 'text/event-stream' });
    const gui = (o: unknown) => r.write(`data: ${JSON.stringify(o)}\n\n`);
    if (claude) {
      if (luc === 'treo') { gui({ type: 'content_block_delta', delta: { type: 'text_delta', text } }); return; }
      gui({ type: 'message_start', message: { usage: { input_tokens: 1000 } } }); gui({ type: 'content_block_delta', delta: { type: 'text_delta', text } });
      if (luc !== 'cut') gui({ type: 'message_delta', delta: { stop_reason: ly }, usage: { output_tokens: 50 } });
    } else {
      gui({ choices: [{ delta: { content: text } }] }); if (luc === 'treo') return;
      if (luc !== 'cut') gui({ choices: [{ delta: {}, finish_reason: ly }], usage: { prompt_tokens: 1000, completion_tokens: 50 } });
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

const { prisma } = await import('../config/database.js'); await import('../config/env.js');
for (const k of Object.keys(process.env)) if (/GWAI|AGENT_GATEWAY|GROQ|OPENROUTER|CUONGMINI|_KEY_GPT/.test(k)) delete process.env[k]; // .env thật không được lọt vào
process.env.LLM_GATEWAY_API_KEY_GPT = 'sk-gia';
const cache = new Map<string, string>(); let daDung = 0; let chamNguoi = 0; let bai: any; let chiTiet: any; let phuDe: any; let nop: any;
const khoaKho = (d: any) => JSON.stringify([d.lessonId, d.cacheKey, d.lang]);
const gia: Record<string, unknown> = {
  lesson: { findUnique: async () => bai }, lessonDetail: { findUnique: async () => chiTiet }, lessonOwnTranscript: { findUnique: async () => phuDe }, lessonTranscript: { findUnique: async () => null },
  lessonQuizAttempt: { findFirst: async () => nop },
  lessonAiAnswer: {
    findUnique: async ({ where: { lessonId_cacheKey_lang: w } }: any) => { const a = cache.get(khoaKho(w)); return a ? { answer: a } : null; },
    updateMany: async () => ({ count: 0 }), create: async ({ data }: any) => { if (cache.has(khoaKho(data))) throw new Error('P2002'); cache.set(khoaKho(data), data.answer); },
  },
  interviewLLMCallLog: { aggregate: async () => ({ _sum: { inputTokens: daDung, outputTokens: 0, costUsd: 0 } }), create: async ({ data }: any) => { soGhi.push(data); daDung += (data.inputTokens ?? 0) + (data.outputTokens ?? 0); return {}; } },
  cvLLMCallLog: { aggregate: async () => ({ _sum: { costUsd: 0 } }) },
  user: { findUnique: async ({ where }: any) => { if (chamNguoi) await new Promise((z) => setTimeout(z, chamNguoi)); return { id: where.id, isPro: true, proExpiresAt: null, roles: [] }; } },
};
for (const [k, v] of Object.entries(gia)) Object.defineProperty(prisma, k, { value: v, configurable: true });
const S = await import('./courseTutor.service.js');
const { cauSlide, CHIP_BAI, CHIP_VIDEO } = await import('./courseTutor.cauMau.js');
const { dangGiu } = await import('./llm/giuCho.js');

const BAI = (content = '<p>Nội dung bài</p>', lessonType = 'DOCUMENT', details: unknown = null) =>
  ({ id: 7, title: 'Bài', content, lessonType, details, section: { title: 'C', course: { courseCode: 'SE1', title: 'K', slug: 'k', instructorId: 99 } } });
beforeEach(() => { luot++; goi.length = 0; cache.clear(); daDung = 0; chamNguoi = 0; dinh = 0; ngat = 0; soGhi.length = 0; kieu = 'du'; bai = BAI(); chiTiet = {}; phuDe = null; nop = null; });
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
  daDung = 4_999_000; kieu = 'cham';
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

/** Đợi tới khi `f` đúng, tối đa 3 giây. */
const doi = async (f: () => boolean) => { for (let i = 0; i < 300 && !f(); i++) await new Promise((z) => setTimeout(z, 10)); assert.ok(f(), String(f)); };

test('đóng trang giữa câu: ngắt cổng, trả làn cho câu sau ngay, vẫn tính phần đã tiêu, không coi là AI hỏng', async () => {
  kieu = 'treo'; const bo = [1, 2, 3].map(() => new AbortController());
  const cu = bo.map((c, i) => hoi({ question: `câu ${i}`, signal: c.signal }));
  await doi(() => goi.length === 3);
  kieu = 'du'; let xong = false; const sau = hoi({ question: 'câu thứ tư' }).then((r) => { xong = true; return r; });
  await nghi(); assert.equal(xong, false, 'đủ 3 làn thì phải chờ');
  bo[0].abort(); await assert.rejects(cu[0], /Đã huỷ/); assert.ok((await sau).answer);
  await doi(() => ngat === 1); // chỉ đúng lượt bị đóng
  const ghi = soGhi.find((x) => x.success); assert.ok(ghi.inputTokens > 100); assert.ok(ghi.outputTokens > 10); assert.equal(soGhi.filter((x) => !x.success).length, 0);
  bo[1].abort(); bo[2].abort(); await Promise.allSettled(cu); assert.equal(dangGiu(1), 0);
  assert.equal(goi.length, 4, 'huỷ thì không thử lại');
});

test('đóng trang khi còn xếp hàng: rời hàng, không gọi cổng', async () => {
  kieu = 'treo'; const c = new AbortController(); const cu = [1, 2, 3].map((i) => hoi({ question: `câu ${i}`, signal: c.signal }));
  await doi(() => goi.length === 3); const c4 = new AbortController(); let dangCho = false; const cho = hoi({ question: 'chờ', signal: c4.signal, onCho: (d: boolean) => { dangCho = d; } });
  await doi(() => dangCho); c4.abort(); // đợi đúng lúc đã vào hàng, không canh giờ: máy bận thì 15 ms chưa kịp vào hàng (GIUCHO2912)
  await assert.rejects(cho, /Đã huỷ/); assert.equal(goi.length, 3);
  c.abort(); await Promise.allSettled(cu); assert.equal(dangGiu(1), 0);
});

test('đóng trang trước khi tới bước xếp hàng (kho dữ liệu chậm): không bỏ lại chỗ giữ tạm', async () => {
  chamNguoi = 20; const c = new AbortController(); const cho = hoi({ question: 'đóng ngay', signal: c.signal });
  c.abort(); await assert.rejects(cho, /Đã huỷ/); assert.equal(goi.length, 0); assert.equal(dangGiu(1), 0);
});

test('phòng thi: cổng đầu im lặng quá hạn thì bị ngắt hẳn trước khi sang cổng khác, một câu không giữ hai làn', { timeout: 15_000 }, async () => {
  const { askExamTutorStream } = await import('./examTutor.service.js');
  const cau = { id: 9, examId: 3, sectionId: 4, prompt: 'Chọn A hay B?', options: [], correctIndexes: [0], explanation: 'vì A', sampleSolution: null, rubric: null, exam: { id: 3, title: 'Đề', isPublished: true, course: null } };
  Object.defineProperty(prisma, 'examQuestion', { value: { findUnique: async () => cau, findFirst: async () => cau }, configurable: true });
  Object.defineProperty(prisma, 'examQuestionComment', { value: { findFirst: async () => null, create: async () => ({ id: 1 }) }, configurable: true });
  Object.defineProperty(prisma, 'examAttempt', { value: { findMany: async () => [] }, configurable: true }); Object.defineProperty(prisma, 'appSetting', { value: { findUnique: async () => null }, configurable: true });
  process.env.EXAM_TUTOR_CHO_CHU_MS = '60'; kieu = 'imBaDau'; // ba lượt đầu im, lượt sau trả lời: không phải canh giờ để đổi kiểu
  try {
    const ds = Array.from({ length: 3 }, (_, i) => askExamTutorStream({ userId: 5, questionId: 9, mode: 'free_qa', question: `vì sao ${i}?`, history: [{ role: 'user', content: 'x' }] }, () => {}));
    const kq = await Promise.all(ds); assert.ok(kq.every((x) => x.answer)); await doi(() => ngat === 3);
    assert.equal(goi.length, 6); assert.equal(dangGiu(5), 0);
    assert.equal(soGhi.filter((x) => !x.success).length, 3); assert.ok(soGhi.filter((x) => !x.success).every((x) => x.inputTokens === 0), 'máy chủ tự bỏ cuộc thì không tính cho người hỏi');
  } finally { delete process.env.EXAM_TUTOR_CHO_CHU_MS; }
});

test('phải xếp hàng: báo đang chờ rồi báo tới lượt; giờ chờ không tính vào hạn chờ chữ đầu; không phải chờ thì không báo', async () => {
  const { askExamTutorStream } = await import('./examTutor.service.js');
  const cau = { id: 9, examId: 3, sectionId: 4, prompt: 'Chọn A hay B?', options: [], correctIndexes: [0], explanation: 'vì A', sampleSolution: null, rubric: null, exam: { id: 3, title: 'Đề', isPublished: true, course: null } };
  Object.defineProperty(prisma, 'examQuestion', { value: { findUnique: async () => cau, findFirst: async () => cau }, configurable: true });
  Object.defineProperty(prisma, 'examQuestionComment', { value: { findFirst: async () => null, create: async () => ({ id: 1 }) }, configurable: true });
  Object.defineProperty(prisma, 'examAttempt', { value: { findMany: async () => [] }, configurable: true }); Object.defineProperty(prisma, 'appSetting', { value: { findUnique: async () => null }, configurable: true });
  kieu = 'treo'; const c = new AbortController(); const cu = [1, 2, 3].map((i) => hoi({ userId: 8, question: `câu ${i}`, signal: c.signal })); await doi(() => goi.length === 3);
  const bai: boolean[] = []; const thi: boolean[] = []; process.env.EXAM_TUTOR_CHO_CHU_MS = '100';
  try {
    const a = hoi({ userId: 8, question: 'chờ', onCho: (d: boolean) => bai.push(d) });
    const b = askExamTutorStream({ userId: 8, questionId: 9, mode: 'free_qa', question: 'vì sao?', history: [{ role: 'user', content: 'x' }], onCho: (d) => thi.push(d) }, () => {});
    await doi(() => bai.length === 1 && thi.length === 1); await new Promise((z) => setTimeout(z, 250)); // quá hạn chờ chữ đầu mà vẫn đang xếp hàng
    assert.deepEqual([bai, thi, goi.length], [[true], [true], 3]);
    kieu = 'du'; c.abort(); await Promise.allSettled(cu); assert.ok((await a).answer); assert.ok((await b).answer); assert.deepEqual([bai, thi], [[true, false], [true, false]]); assert.equal(goi.length, 5, 'không đổi cổng');
    const k: boolean[] = []; await hoi({ userId: 8, question: 'một mình', onCho: (d: boolean) => k.push(d) }); assert.deepEqual(k, []);
  } finally { delete process.env.EXAM_TUTOR_CHO_CHU_MS; }
});

test('chọn bậc: câu có sẵn không trừ lượt và mỗi bậc một kho; hết lượt thì 3.11 trả lời; app cũ của tài khoản thường chạy 3.11', async () => {
  const L = await import('./cuongMini/luotModel.js'); L.datKho(L.khoRam()); let pro = false; L.datDocNguoi(async () => ({ pro, emailOk: true })); const cu = prisma.user;
  Object.defineProperty(prisma, 'user', { value: { findUnique: async ({ where }: any) => ({ id: where.id, isPro: pro, proExpiresAt: null, roles: [] }) }, configurable: true });
  const con = async (m: string) => (await L.xemLuot(1)).model.find((x) => x.id === m)!.con; const max = { ...CHIP, model: 'cuongmini-max' };
  try {
    const a = await hoi(max); await nghi(); assert.equal(a.model, 'cuongmini-max'); assert.deepEqual(a.luot, { model: 'cuongmini-max', con: 9, gioiHan: 10 }); assert.equal(await con('cuongmini-max'), 9);
    const b = await hoi(max); assert.equal(b.cached, true); assert.equal(b.model, 'cuongmini-max'); assert.equal(await con('cuongmini-max'), 9, 'câu có sẵn không trừ');
    const n = goi.length; assert.equal((await hoi({ ...CHIP, model: 'cuongmini-3.11' })).cached, false); await nghi(); assert.equal(goi.length, n + 1, 'bậc khác không dùng chung kho'); assert.equal(goi.at(-1).model, 'claude-haiku-5-5');
    const c = await hoi({}); assert.equal(c.model, 'cuongmini-3.11'); assert.equal(c.fellBack, undefined);
    for (let i = 0; i < 9; i++) (await L.xinLuot(1, 'cuongmini-max')).cho!.chot();
    const m = await S.moLuotGiaSu(7, { userId: 1, question: 'câu mới', model: 'cuongmini-max' }); assert.equal(m.tuChoi!.ma, 'HET_LUOT_MODEL'); assert.equal(m.bac, 'cuongmini-3.11'); S.huyLuotGiaSu(m);
    assert.equal((await S.moLuotGiaSu(7, { userId: 1, ...max } as any)).tuChoi, undefined, 'câu có sẵn thì hết lượt vẫn đọc được');
    assert.equal((await S.moLuotGiaSu(7, { userId: 1, question: 'ảnh này là gì', model: 'cuongmini-3.11', images: [{ media_type: 'image/png', data: 'AA' }] })).bac, 'cuongmini-pro-2');
    kieu = 'tran'; const t = await hoi({ question: 'dài', model: 'cuongmini-3.11' }); assert.match(t.answer, /chạm trần độ dài/); assert.equal(t.mucLuu, 'khong');
    pro = true; kieu = 'du'; assert.equal((await hoi({})).model, undefined, 'app cũ của Pro giữ chuỗi cũ'); assert.equal((await hoi({ model: 'cuongmini-max' })).luot!.con, null);
    await assert.rejects(S.askCourseTutor(7, { question: 'x' } as any), /Đăng nhập/);
  } finally { Object.defineProperty(prisma, 'user', { value: cu, configurable: true }); L.datKho(null); L.datDocNguoi(); }
});

test('admin và trần = 0: không xếp hàng', async () => {
  const cu = prisma.user; kieu = 'cham';
  Object.defineProperty(prisma, 'user', { value: { findUnique: async ({ where }: any) => ({ id: where.id, isPro: true, proExpiresAt: null, roles: [{ role: { name: 'ROLE_ADMIN' } }] }) }, configurable: true });
  await Promise.all(Array.from({ length: 6 }, (_, i) => hoi({ userId: 77, question: `câu ${i}` }))); assert.equal(dinh, 6);
  Object.defineProperty(prisma, 'user', { value: cu, configurable: true });
  process.env.INTERVIEW_DAILY_TOKEN_CAP = '0'; dinh = 0;
  try { await Promise.all(Array.from({ length: 6 }, (_, i) => hoi({ userId: 78, question: `câu ${i}` }))); assert.equal(dinh, 6); } finally { delete process.env.INTERVIEW_DAILY_TOKEN_CAP; }
});

test('đọc ảnh và CV: giữ chỗ hạn mức suốt lượt gọi, tối đa 3 lượt cùng lúc; sổ CV tách sổ chung', async () => {
  const { visionComplete } = await import('./docTools/vision.js'); const { cvLlmComplete, checkTokenQuota: hanMucCv } = await import('./cv/llm/index.js');
  Object.defineProperty(prisma, 'cvLLMCallLog', { value: { aggregate: async () => ({ _sum: { inputTokens: 0, outputTokens: 0, costUsd: 0 } }), create: async () => ({}) }, configurable: true });
  const anh = () => visionComplete({ system: 's', userText: 'đọc', images: [{ mediaType: 'image/png', data: 'AA' }], userId: 6 });
  kieu = 'cham'; const ds = Array.from({ length: 5 }, anh); await doi(() => goi.length === 3); assert.ok(dangGiu(6) > 3 * 1500);
  await Promise.all(ds); assert.equal(dinh, 3); assert.equal(goi.length, 5); assert.equal(dangGiu(6), 0);
  dinh = 0; goi.length = 0; const cv = Array.from({ length: 5 }, () => cvLlmComplete({ task: 'translate', system: 's', messages: [{ role: 'user', content: 'x' }], userId: 6 }));
  await doi(() => goi.length === 3); assert.ok(dangGiu(6, Date.now(), 'cv') > 0); assert.equal(dangGiu(6), 0); await Promise.all(cv); assert.equal(dinh, 3);
  process.env.CV_DAILY_TOKEN_CAP = '6000';
  try { assert.deepEqual(await Promise.all(Array.from({ length: 5 }, () => hanMucCv(66))), [true, true, false, false, false]); } finally { delete process.env.CV_DAILY_TOKEN_CAP; }
});
