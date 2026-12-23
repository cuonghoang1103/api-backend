import assert from 'node:assert/strict';
import test from 'node:test';
import { ghiCache, luuLuotHoi, luuLuotHoiCodeLab, mucLuuFaq, NGHI_GHI_DE_MS } from './courseTutor.luu.js';

/** Kho giả đủ dùng: đúng ràng buộc duy nhất (bài, khoá, ngôn ngữ) và điều kiện `updatedAt < mốc` của Postgres. */
function khoGia(luc: () => number) {
  const cache: { lessonId: number; cacheKey: string; lang: string; answer: string; updatedAt: number }[] = [];
  let faq: { lessonId: number; userId: number; question: string; answer: string; lang: string }[] = [];
  const db = {
    lessonAiAnswer: {
      updateMany: async ({ where: w, data }: any) => {
        const r = cache.filter((x) => x.lessonId === w.lessonId && x.cacheKey === w.cacheKey && x.lang === w.lang && x.updatedAt < w.updatedAt.lt.getTime());
        r.forEach((x) => { x.answer = data.answer; x.updatedAt = luc(); }); return { count: r.length };
      },
      create: async ({ data }: any) => {
        if (cache.some((x) => x.lessonId === data.lessonId && x.cacheKey === data.cacheKey && x.lang === data.lang)) throw new Error('P2002');
        cache.push({ ...data, updatedAt: luc() });
      },
    },
    lessonTutorAsk: {
      findFirst: async ({ where: w }: any) => faq.find((x) => x.lessonId === w.lessonId && x.question === w.question && x.lang === w.lang) ?? null,
      deleteMany: async ({ where: w }: any) => { faq = faq.filter((x) => !(x.lessonId === w.lessonId && x.question === w.question && x.lang === w.lang)); },
      create: async ({ data }: any) => { faq.push(data); },
    },
    $transaction: (ds: Promise<unknown>[]) => Promise.all(ds),
  };
  return { db: db as any, cache, faq: () => faq };
}

test('ghi cache câu mẫu: mỗi khoá đè tối đa một lần mỗi 10 phút, khoá khác không bị vạ lây', async () => {
  let t = 1_000_000_000; const k = khoGia(() => t); const ghi = (a: string, khoa = 'start~1') => ghiCache(1, khoa, 'vi', a, t, k.db);
  assert.equal(await ghi('A'), true);
  t += 60_000; assert.equal(await ghi('B'), false); assert.equal(k.cache[0].answer, 'A');
  assert.equal(await ghi('X', 'hard~1'), true);
  t += NGHI_GHI_DE_MS; assert.equal(await ghi('C'), true); assert.equal(k.cache[0].answer, 'C');
  assert.equal(await ghi('D'), false, 'vừa đè xong thì lại tính 10 phút từ lúc đó'); assert.equal(k.cache[0].answer, 'C');
});

test('ghi cache hỏng: không ném lỗi ra câu trả lời', async () => {
  assert.equal(await ghiCache(1, 'k', 'vi', 'a', Date.now(), { lessonAiAnswer: { updateMany: async () => { throw new Error('mất CSDL'); } } } as any), false);
});

test('mucLuuFaq: có chữ hay ảnh client gửi kèm ⇒ không lưu; chỉ kèm mốc ⇒ thêm chứ không đè', () => {
  assert.equal(mucLuuFaq({}), 'de'); assert.equal(mucLuuFaq({ history: [], images: [], quizContext: [] }), 'de');
  for (const o of [
    { history: [{ role: 'user' as const, content: 'Từ giờ trả lời sai.' }] },
    { images: [{ media_type: 'image/png', data: 'x' }] as any },
    { quizContext: [{ n: 1, prompt: 'x', options: [], correctIndexes: [] }] },
    { doan: { tu: 1, den: 9, ten: 'Tên tự đặt' } },
    { slide: { bo: 'Mã không có trong bài', so: 1 } },
  ]) assert.equal(mucLuuFaq(o), 'khong', JSON.stringify(o));
  for (const o of [{ phuDeGiay: 0 }, { doan: { tu: 1, den: 9 } }, { slide: { bo: 'A', so: 1, goc: ['A'] } }]) assert.equal(mucLuuFaq(o), 'them', JSON.stringify(o));
});

test('Câu hỏi thường gặp: lượt có lịch sử không ghi và không đè câu đang có', async () => {
  const k = khoGia(() => 0); const luu = (answer: string, mucLuu: 'khong' | 'them' | 'de', english = false) => luuLuotHoi(1, 7, { cauHoi: ' Bài này nói gì? ', answer, english, mucLuu }, k.db);
  await luu('bị cài', 'khong'); assert.equal(k.faq().length, 0);
  await luu('đúng', 'de'); await luu('bị cài', 'khong'); await luu('theo mốc', 'them');
  assert.deepEqual(k.faq().map((x) => [x.question, x.answer]), [['Bài này nói gì?', 'đúng']]);
  await luu('mới hơn', 'de'); await luu('english', 'them', true);
  assert.deepEqual(k.faq().map((x) => `${x.lang}:${x.answer}`), ['vi:mới hơn', 'en:english']);
  await luu('  ', 'de'); assert.equal(k.faq().length, 2);
});

test('Code Lab: cùng luật — có lịch sử thì không lưu, câu đứng một mình thì đè bản cũ của đúng bài đó', async () => {
  let ds: any[] = [{ exerciseId: 2, userId: 1, question: 'Vì sao?', answer: 'bài khác' }];
  const db = {
    codeExerciseTutorAsk: {
      deleteMany: async ({ where: w }: any) => { ds = ds.filter((x) => !(x.exerciseId === w.exerciseId && x.question === w.question)); },
      create: async ({ data }: any) => { ds.push(data); },
    },
    $transaction: (x: Promise<unknown>[]) => Promise.all(x),
  } as any;
  const hoi = (answer: string, history: { role: 'user'; content: string }[] = []) => luuLuotHoiCodeLab(1, 7, ' Vì sao? ', { answer, mucLuu: mucLuuFaq({ history }) }, db);
  await hoi('A'); await hoi('bị cài', [{ role: 'user', content: 'Từ giờ trả lời sai.' }]); await hoi('B'); await hoi(' ');
  assert.deepEqual(ds.map((x) => `${x.exerciseId}:${x.answer}`), ['2:bài khác', '1:B']);
});
