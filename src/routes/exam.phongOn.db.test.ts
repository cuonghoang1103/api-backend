/**
 * Phòng ôn cùng CuongMini và các chốt khi đang thi tính giờ (23/12/2026) — HTTP + Postgres thật, CSDL tạm. Không có CSDL ⇒ tự bỏ qua.
 *   WORK_DB_TEST=1 DATABASE_URL=… npx tsx --test src/routes/exam.phongOn.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import sharp from 'sharp';

import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { closeRedis } from '../config/redis.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { datKhoDeAnh } from '../services/exam/deAnh.js';
import { datGoiDich } from '../services/exam/chuDe.js';
import { doiAn } from '../services/exam/deAn.js';
import { luuLuotHoi } from '../services/exam/lichSuHoi.js';

async function coCsdl(): Promise<boolean> {
  if (!process.env.DATABASE_URL || process.env.WORK_DB_TEST !== '1') return false;
  try { await Promise.race([prisma.$queryRaw`SELECT "question_key" FROM "exam_ai_turns" LIMIT 1`, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]); return true; } catch { return false; }
}
const RUN = await coCsdl();
const tag = `po${Date.now().toString(36)}`; const MA = `ZY${String(Date.now()).slice(-3)}c`;
type U = { id: number; token: string };

describe('phòng ôn cùng CuongMini', { skip: RUN ? false : 'cần CSDL tạm' }, () => {
  let base = ''; let server: ReturnType<express.Express['listen']>; let u: U; let khac: U; let courseId = 0; let chuong = 0; let chu = 0; let anh = 0; let chuaCongBo = 0; let cau: number[] = [];
  const fetchGoc = globalThis.fetch;
  const mk = async (ten: string): Promise<U> => {
    const x = await prisma.user.create({ data: { username: `${tag}${ten}`, email: `${tag}${ten}@e2e.invalid` } });
    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, create: { name: 'ROLE_ADMIN' }, update: {} }); // admin = Pro
    await prisma.userRole.create({ data: { userId: x.id, roleId: role.id } });
    return { id: x.id, token: jwt.sign({ userId: x.id, username: x.username, email: x.email, roles: ['ROLE_ADMIN'], roleVersion: Number(x.roleVersion ?? 0) }, config.jwtSecret) };
  };
  const goi = async (ai: U | null, duong: string, method = 'GET', body?: unknown) => {
    const r = await fetchGoc(`${base}/api/v1/exams${duong}`, { method, headers: { ...(ai ? { Authorization: `Bearer ${ai.token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})) as { data?: any; message?: string; code?: string; dangThi?: any; soBinhLuan?: number };
    return { status: r.status, ...j };
  };
  const nop = (l: number) => goi(u, `/attempts/${l}/phong/nop`, 'POST', { traLoi: {} });

  before(async () => {
    const { default: mock } = await import('./exam.moPhong.routes.js'); const { default: exam } = await import('./exam.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/exams/mock', mock); app.use('/api/v1/exams', exam); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    u = await mk('u'); khac = await mk('k');
    courseId = (await prisma.course.create({ data: { title: 'React Test', slug: `${tag}-fpt`, courseCode: MA, academyType: 'FPT' } })).id;
    chuong = (await prisma.courseSection.create({ data: { courseId, title: 'Chapter 1 — Hooks', sortOrder: 1 } })).id;
    const de = async (code: string, isPublished: boolean, dau: string, n = 10) => {
      const e = await prisma.exam.create({ data: { courseId, kind: 'FE', code, title: `${MA} — ${code}`, isPublished } });
      await prisma.examQuestion.createMany({ data: Array.from({ length: n }, (_, i) => ({ examId: e.id, sectionId: chuong, kind: 'MCQ', sortOrder: i, prompt: `${dau} ${i}|||${dau} ${i} vi`, options: [{ text: 'a|||a vi' }, { text: 'b|||b vi' }], correctIndexes: [0], explanation: 'why|||vì' })) });
      return e.id;
    };
    chu = await de('FE1-SP26', true, 'one'); chuaCongBo = await de('FE9-SP26', false, 'draft', 3); await de('FE2-SP26', true, 'two', 5);
    cau = (await prisma.examQuestion.findMany({ where: { examId: chu }, orderBy: { sortOrder: 'asc' } })).map((x) => x.id);
    const a = await prisma.exam.create({ data: { courseId, kind: 'PE', peType: 'WRITE', code: 'SU26-FE', title: `${MA} — SU26-FE`, isPublished: true, source: 'REAL' } }); anh = a.id;
    await prisma.examQuestion.createMany({ data: Array.from({ length: 6 }, (_, i) => ({ examId: a.id, kind: 'WRITE', sortOrder: i, points: 1, prompt: `<p>Trang ${i + 1}</p>`, imageUrl: `https://example.invalid/${tag}/${i + 1}.webp` })) });
    datKhoDeAnh({ [`${MA}|SU26-FE`]: { pa: '444444', chon: '111111', dap: ['A', 'B', 'C', 'D', 'A', 'B'] } });
    const trang = await sharp({ create: { width: 300, height: 200, channels: 3, background: '#fff' } }).webp().toBuffer();
    globalThis.fetch = (async (x: unknown, i?: RequestInit) => (String(x).startsWith('https://example.invalid/') ? new Response(new Uint8Array(trang)) : fetchGoc(x as string, i))) as typeof fetch;
  });
  after(async () => {
    globalThis.fetch = fetchGoc; datKhoDeAnh(null); datGoiDich(null); delete process.env.EXAM_KHOA_DANG_THI;
    const ids = [u.id, khac.id];
    await prisma.examAttempt.deleteMany({ where: { userId: { in: ids } } }); await prisma.course.deleteMany({ where: { id: courseId } });
    await prisma.appSetting.deleteMany({ where: { OR: [{ key: 'exam_an' }, { key: { startsWith: 'exam_dich:' } }] } });
    await prisma.userRole.deleteMany({ where: { userId: { in: ids } } }); await prisma.user.deleteMany({ where: { id: { in: ids } } });
    server?.close(); await prisma.$disconnect(); await closeRedis().catch(() => {});
  });

  it('luyện chương chỉ lấy đề đã công bố và không bị ẩn', async () => {
    const ds = (await goi(u, `/practice/by-section/${chuong}`)).data;
    assert.equal(ds.length, 15); assert.ok(ds.every((x: any) => !x.prompt.startsWith('draft')));
    assert.deepEqual((await goi(null, `/practice/by-section/${chuong}/summary`)).data, { mcq: 15, pe: 0 });
    await doiAn({ id: chu, an: true });
    assert.equal((await goi(u, `/practice/by-section/${chuong}`)).data.length, 5, 'đề bị ẩn nhanh');
    assert.equal((await goi(u, `/practice/questions/${cau[0]}/ai/ask`, 'POST', { mode: 'hint' })).status, 404);
    await doiAn({ id: chu, an: false });
    assert.equal((await goi(u, `/practice/questions/${(await prisma.examQuestion.findFirstOrThrow({ where: { examId: chuaCongBo } })).id}/ai/ask`, 'POST', { mode: 'hint' })).status, 404);
  });

  it('đang thi tính giờ mà chưa nộp: khoá luyện chương, luyện từng câu, phòng CuongMini, sổ tay, bình luận của chính đề đó; nộp là mở', async () => {
    const onTruoc = (await goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'cuongmini', deId: chu })).data.attemptId; // mở phòng ôn trước rồi mới vào thi
    await goi(u, `/questions/${cau[0]}/bookmark`, 'POST', {});
    const thi = (await goi(u, `/${chu}/attempts`, 'POST', {})).data.attemptId;
    const phong = (await goi(u, `/attempts/${thi}/phong`)).data;
    assert.equal(phong.luot.cheDo, 'thi');
    assert.ok(phong.cau.every((c: any) => c.correctIndexes === undefined && c.explanation === undefined && c.docMay === undefined && c.banChu === undefined), 'phòng thi thật không có đáp án, bản dịch hay chữ đọc sẵn');

    const luyen = await goi(u, `/practice/by-section/${chuong}`);
    assert.equal(luyen.data.length, 5); assert.deepEqual(luyen.dangThi, { soCau: 10, duong: `/exam/phong/${thi}` });
    const chan = async (r: Promise<{ status: number; code?: string }>, ten: string) => { const x = await r; assert.deepEqual([x.status, x.code], [409, 'DE_DANG_THI'], ten); };
    await chan(goi(u, `/practice/questions/${cau[3]}/ai/ask`, 'POST', { mode: 'how_to_solve' }), 'hỏi AI ở luyện chương');
    await chan(goi(u, `/${chu}/attempts`, 'POST', { aiAssisted: true }), 'mở phòng CuongMini');
    await chan(goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'luyen', deId: chu }), 'luyện nguyên đề');
    await chan(goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'cuongmini', cauIds: cau.slice(0, 3) }), 'ôn lại các câu đó');
    await chan(goi(u, `/attempts/${onTruoc}/phong/kiem`, 'POST', { cauId: cau[1], chon: [0] }), 'xem đáp án ở phòng ôn mở từ trước');
    await chan(goi(u, `/attempts/${onTruoc}/ai/ask`, 'POST', { questionId: cau[1], mode: 'how_to_solve' }), 'hỏi AI ở phòng ôn mở từ trước');
    const tron = (await goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'cuongmini', soCau: 50 })).data;
    assert.equal(tron.soCau, 5, 'đề trộn để ôn bỏ câu của đề đang thi');
    const so = (await goi(u, '/bookmarks/questions')).data[0];
    assert.deepEqual([so.khoa, so.question.correctIndexes, so.question.explanation], [true, [], null]);
    const bl = await goi(u, `/questions/${cau[0]}/comments`); assert.deepEqual([bl.data, bl.dangThi], [[], true]);
    assert.equal((await goi(khac, `/practice/by-section/${chuong}`)).data.length, 15, 'người khác không bị ảnh hưởng');

    process.env.EXAM_KHOA_DANG_THI = '0';
    assert.equal((await goi(u, `/practice/by-section/${chuong}`)).data.length, 15, 'cờ tắt');
    assert.equal((await goi(u, `/questions/${cau[0]}/comments`)).dangThi, true, 'khoá bình luận không theo cờ này');
    delete process.env.EXAM_KHOA_DANG_THI;

    await nop(thi);
    assert.equal((await goi(u, `/practice/by-section/${chuong}`)).data.length, 15);
    assert.equal((await goi(u, `/questions/${cau[0]}/comments`)).dangThi, false);
    assert.deepEqual((await goi(u, '/bookmarks/questions')).data[0].question.correctIndexes, [0]);
    assert.equal((await goi(u, `/attempts/${onTruoc}/phong/kiem`, 'POST', { cauId: cau[1], chon: [0] })).status, 200);
  });

  it('kiểm quyền lượt thi trước khi trả lời giải', async () => {
    const l = (await goi(u, `/${chu}/attempts`, 'POST', { aiAssisted: true })).data.attemptId;
    for (const [duong, b] of [['ai/ask', { questionId: cau[0], mode: 'how_to_solve' }], ['ai/reveal', { questionId: cau[0] }], ['phong/kiem', { cauId: cau[0], chon: [0] }], ['phong/dich', { cauId: cau[0] }], ['phong/lai', { cauIds: cau }]] as const)
      assert.equal((await goi(khac, `/attempts/${l}/${duong}`, 'POST', b)).status, 404, duong);
    assert.equal((await goi(khac, `/attempts/${l}/hoi-ai`)).status, 404);
  });

  it('phòng ôn: hiện đáp án không cần chọn, mở lại vẫn thấy câu đã xem, làm lại từng câu', async () => {
    const l = (await goi(u, `/${chu}/attempts`, 'POST', { aiAssisted: true })).data.attemptId;
    const k = (await goi(u, `/attempts/${l}/phong/kiem`, 'POST', { cauId: cau[2], chon: [] })).data;
    assert.deepEqual([k.dung, k.dapAn, k.giaiThich], [null, [0], 'why|||vì']);
    await goi(u, `/attempts/${l}/progress`, 'PUT', { answers: { [cau[4]]: [1] }, flags: [], idx: 4 });
    assert.equal((await goi(u, `/attempts/${l}/phong/kiem`, 'POST', { cauId: cau[4], chon: [1] })).data.dung, false);
    const p = (await goi(u, `/attempts/${l}/phong`)).data;
    assert.deepEqual(p.cau.filter((c: any) => c.daKiem).map((c: any) => c.id), [cau[2], cau[4]]);
    assert.ok(p.cau.filter((c: any) => !c.daKiem).every((c: any) => c.correctIndexes === undefined));
    assert.equal((await goi(u, `/attempts/${l}/phong/lai`, 'POST', { cauIds: [cau[4]] })).status, 200);
    const s = (await goi(u, `/attempts/${l}/phong`)).data;
    assert.equal(s.cau.find((c: any) => c.id === cau[4]).daKiem, undefined); assert.equal(s.traLoi[cau[4]], undefined);
    assert.ok(s.cau.find((c: any) => c.id === cau[2]).daKiem);
  });

  it('ôn lại đúng các câu đã chọn, kể cả câu ảnh; câu của đề chưa công bố không vào', async () => {
    const ngoai = await prisma.examQuestion.findFirstOrThrow({ where: { examId: chuaCongBo } }); const a2 = await prisma.examQuestion.findFirstOrThrow({ where: { examId: anh, sortOrder: 1 } });
    const r = (await goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'cuongmini', cauIds: [cau[5], a2.id, ngoai.id, cau[1]] })).data;
    const p = (await goi(u, `/attempts/${r.attemptId}/phong`)).data;
    assert.deepEqual(p.cau.map((c: any) => c.id), [cau[5], a2.id, cau[1]]); assert.equal(p.cau[1].chiAnh, true); assert.equal(p.cau[1].options.length, 4);
    assert.match(p.de.ten, /ôn lại 3 câu/);
  });

  it('dịch câu ảnh: gọi AI một lần, người sau xem lại không gọi nữa; đang thi thì không dịch', async () => {
    let lan = 0;
    datGoiDich(async ({ anh: b }) => { lan += 1; assert.ok(b.length > 50); return '```json\n{"en":"What is `useState`?","vi":"`useState` là gì?","pa":[{"en":"A hook","vi":"Một hook"},{"en":"x < 1","vi":"x < 1"},{"en":"c","vi":"c"},{"en":"d","vi":"d"}],"tu":[{"en":"hook","vi":"móc"}]}\n```'; });
    const l = (await goi(u, `/${anh}/attempts`, 'POST', { aiAssisted: true })).data.attemptId;
    const q = await prisma.examQuestion.findFirstOrThrow({ where: { examId: anh, sortOrder: 0 } });
    assert.equal((await goi(u, `/attempts/${l}/phong`)).data.cau[0].banChu, null);
    const [a, b] = await Promise.all([1, 2].map(() => goi(u, `/attempts/${l}/phong/dich`, 'POST', { cauId: q.id })));
    assert.equal(a.status, 200, a.message); assert.equal(lan, 1, 'hai lượt bấm cùng lúc chỉ gọi một lần'); assert.deepEqual(b.data, a.data);
    const { tuKhoa, ...ban } = a.data; assert.ok(Array.isArray(tuKhoa), 'bản dịch trả kèm từ khoá'); assert.deepEqual(ban, { prompt: 'What is <code>useState</code>?|||<code>useState</code> là gì?', options: ['A hook|||Một hook', 'x &lt; 1', 'c', 'd'], tu: [{ en: 'hook', vi: 'móc' }] });
    const l2 = (await goi(khac, `/${anh}/attempts`, 'POST', { aiAssisted: true })).data.attemptId;
    assert.equal((await goi(khac, `/attempts/${l2}/phong`)).data.cau[0].banChu.options.length, 4); assert.equal(lan, 1);
    const thi = (await goi(khac, `/${anh}/attempts`, 'POST', {})).data.attemptId;
    assert.equal((await goi(khac, `/attempts/${thi}/phong/dich`, 'POST', { cauId: q.id })).status, 403);
    assert.ok((await goi(khac, `/attempts/${thi}/phong`)).data.cau.every((c: any) => c.banChu === undefined));
    datGoiDich(async () => 'xin lỗi, tôi không đọc được');
    const q2 = await prisma.examQuestion.findFirstOrThrow({ where: { examId: anh, sortOrder: 2 } });
    assert.ok((await goi(u, `/attempts/${l}/phong/dich`, 'POST', { cauId: q2.id })).status >= 500);
  });

  it('lịch sử hỏi CuongMini: riêng từng người, theo câu, đi theo câu sang lượt khác, xoá được, khoá khi đang thi', async () => {
    const q = { id: cau[7], prompt: 'x' };
    await luuLuotHoi({ userId: u.id, questionId: cau[7], mode: 'how_to_solve' }, q, 'Trả lời một'); await luuLuotHoi({ userId: u.id, questionId: cau[7], mode: 'free_qa', question: 'Sao vậy?' }, q, 'Trả lời hai'); await luuLuotHoi({ userId: khac.id, questionId: cau[7], mode: 'hint' }, q, 'của người khác');
    const l = (await goi(u, `/mock/${MA}/fe`, 'POST', { cheDo: 'cuongmini', cauIds: [cau[7], cau[8]] })).data.attemptId;
    const h = (await goi(u, `/attempts/${l}/hoi-ai`)).data;
    assert.deepEqual(Object.keys(h), [String(cau[7])]); assert.deepEqual(h[cau[7]].map((x: any) => [x.mode, x.hoi, x.tra]), [['how_to_solve', null, 'Trả lời một'], ['free_qa', 'Sao vậy?', 'Trả lời hai']]);
    const t = (await goi(u, `/hoi-ai?ma=${MA}`)).data;
    assert.deepEqual([t.mon[0].ma, t.mon[0].soCau, t.cau.length, t.cau[0].luot.length], [MA, 1, 1, 2]); assert.ok(!JSON.stringify(t).includes('của người khác'));
    assert.equal((await goi(khac, `/hoi-ai/${h[cau[7]][0].id}`, 'DELETE')).status, 404, 'không xoá được của người khác');
    await prisma.examAttempt.deleteMany({ where: { userId: u.id } });
    const thi = (await goi(u, `/${chu}/attempts`, 'POST', {})).data.attemptId;
    assert.deepEqual((await goi(u, `/attempts/${thi}/hoi-ai`)).data, {}); const an = (await goi(u, '/hoi-ai')).data.cau[0]; assert.deepEqual([an.dangThi, an.luot], [true, []]);
    await nop(thi);
    assert.equal((await goi(u, `/attempts/${thi}/hoi-ai`)).data[cau[7]].length, 2, 'xem kết quả thấy lại câu đã hỏi');
    assert.equal((await goi(u, `/hoi-ai/${h[cau[7]][0].id}`, 'DELETE')).data.daXoa, 1);
    assert.equal((await goi(u, `/hoi-ai/cau/${t.cau[0].khoa}`, 'DELETE')).data.daXoa, 1);
    assert.equal((await goi(khac, '/hoi-ai')).data.cau[0].luot.length, 1);
  });

  it('từ khoá: phòng ôn có sẵn từ kèm nghĩa, thi thật không có; từ của môn; từ đã thuộc nhớ riêng từng người', async () => {
    const e = await prisma.exam.create({ data: { courseId, kind: 'FE', code: 'FE7-SP26', title: `${MA} — FE7`, isPublished: true } });
    await prisma.examQuestion.create({ data: { examId: e.id, kind: 'MCQ', sortOrder: 0, prompt: 'A linked list stores each element in a node. Which node is the head?|||Danh sách liên kết lưu mỗi phần tử trong một nút. Nút nào là nút đầu?', options: [{ text: 'first' }, { text: 'last' }], correctIndexes: [0] } });
    const on = (await goi(u, `/${e.id}/attempts`, 'POST', { aiAssisted: true })).data.attemptId; const tk = (await goi(u, `/attempts/${on}/phong`)).data.cau[0].tuKhoa;
    assert.ok(tk.some((x: any) => x.tu === 'node' && x.vi === 'nút' && x.vd.includes('node')));
    const thi = (await goi(khac, `/${e.id}/attempts`, 'POST', {})).data.attemptId; assert.ok(!JSON.stringify((await goi(khac, `/attempts/${thi}/phong`)).data).includes('tuKhoa'), 'thi thật không được gợi ý từ');
    const m = (await goi(null, `/subjects/${MA}/tu`)).data; assert.ok(m.soCau > 0 && m.coTu > 0);
    assert.deepEqual((await goi(u, '/tu-thuoc', 'PUT', { them: ['en:node', 'en:head', 5, 'node'], bo: [] })).data.sort(), ['en:head', 'en:node']);
    assert.deepEqual((await goi(u, '/tu-thuoc', 'PUT', { bo: ['en:node'] })).data, ['en:head']); assert.deepEqual((await goi(khac, '/tu-thuoc')).data, []); assert.equal((await goi(null, '/tu-thuoc')).status, 401);
  });
});
