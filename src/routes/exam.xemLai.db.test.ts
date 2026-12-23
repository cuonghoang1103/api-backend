/**
 * Xem lại bài thi khi đề đổi (WEB-47) — HTTP + Postgres thật. Không có CSDL ⇒ tự bỏ qua.
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/routes/exam.xemLai.db.test.ts
 * Môn thử mang slug của một đề CÓ THẬT trong content/exams nên chỉ chạy trên CSDL tạm (đã có khoá đó thì bỏ qua).
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';

const TEP = 'MAD101-PT.mjs';
const RUN = process.env.WORK_DB_TEST === '1' && !!process.env.DATABASE_URL
  && !(await prisma.course.findFirst({ where: { courseCode: 'MAD101' }, select: { id: true } }).catch(() => true));
const tag = `xl${Date.now().toString(36)}`;
type Q = { id: number; myAnswer: number[] | null; khongKhoiPhuc: boolean; banCu: boolean; correctIndexes: number[]; prompt: string; options: { text: string }[] };

describe('Xem lại bài thi khi đề đổi', { skip: !RUN ? 'cần CSDL tạm (WORK_DB_TEST=1), chưa có môn MAD101' : false }, () => {
  let base = ''; let server: import('node:http').Server; let token = ''; let userId = 0; let courseId = 0; let examId = 0;
  const tam = mkdtempSync(path.join(os.tmpdir(), 'xem-lai-'));
  const call = async (p: string, method = 'GET', body?: unknown) => {
    const r = await fetch(`${base}/api/v1/exams${p}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json() as any; assert.equal(r.status, 200, JSON.stringify(j).slice(0, 300)); return j.data;
  };
  const seed = (file: string) => execFileSync('node', ['scripts/academy-seed-exam.mjs', '--file', file, '--apply'], { encoding: 'utf8' });
  const cauDb = () => prisma.examQuestion.findMany({ where: { examId }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  /** Lượt kiểu trước 09/11/2026: đáp án mang mã câu không còn tồn tại. */
  const luotCu = async (sua?: (per: any[]) => void) => {
    const qs = await cauDb();
    const per: any[] = qs.map((q, i) => { const dung = i % 3 === 0; const selected = i % 5 === 4 ? [] : dung ? q.correctIndexes : [(q.correctIndexes[0] + 1) % 4]; return { questionId: 9_000_000 + i, points: 1, selected, correct: dung && selected.length > 0 }; });
    sua?.(per);
    const a = await prisma.examAttempt.create({ data: { userId, examId, status: 'GRADED', startedAt: new Date('2026-10-20T01:00:00Z'), submittedAt: new Date('2026-10-20T02:00:00Z'), score: 2, maxScore: 10, passed: false,
      answers: Object.fromEntries(per.map((p) => [String(p.questionId), p.selected])), feedback: { perQuestion: per, correctCount: per.filter((p) => p.correct).length, total: per.length } } });
    return { id: a.id, per };
  };

  before(async () => {
    const { default: exam } = await import('./exam.routes.js');
    const app = express(); app.use(express.json({ limit: '5mb' })); app.use('/api/v1/exams', exam); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const u = await prisma.user.create({ data: { username: tag, email: `${tag}@example.com` } }); userId = u.id;
    token = jwt.sign({ userId, username: tag, email: u.email, roles: [], roleVersion: Number(u.roleVersion ?? 0) }, config.jwtSecret);
    courseId = (await prisma.course.create({ data: { title: 'MAD101', slug: `${tag}-mad101`, courseCode: 'MAD101', academyType: 'FPT' } })).id;
    seed(`content/exams/${TEP}`);
    const de = await prisma.exam.findMany({ where: { courseId }, include: { _count: { select: { questions: true } } }, orderBy: { id: 'asc' } });
    examId = de.find((e) => e._count.questions >= 10)!.id;
  });
  after(async () => {
    rmSync(tam, { recursive: true, force: true });
    if (courseId) await prisma.course.delete({ where: { id: courseId } }).catch(() => {});
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    server?.close(); await prisma.$disconnect();
  });

  it('lượt cũ mang mã câu đã mất: hiện lại đúng lựa chọn theo thứ tự câu', async () => {
    const { id, per } = await luotCu();
    const d = await call(`/attempts/${id}`);
    assert.equal(d.soKhongKhoiPhuc, 0);
    (d.questions as Q[]).forEach((q, i) => assert.deepEqual(q.myAnswer ?? [], per[i].selected, `câu ${i + 1}`));
    const theoMa = new Map(d.attempt.feedback.perQuestion.map((p: any) => [p.questionId, p.correct]));
    (d.questions as Q[]).forEach((q, i) => assert.equal(theoMa.get(q.id), per[i].correct));
  });

  it('dữ liệu đã lưu không khớp đề hiện tại: nói rõ không khôi phục được, không hiện gì', async () => {
    const { id } = await luotCu((per) => { per[1].correct = true; });
    const d = await call(`/attempts/${id}`);
    assert.equal(d.soKhongKhoiPhuc, d.questions.length);
    assert.ok((d.questions as Q[]).every((q) => q.myAnswer === null && q.khongKhoiPhuc));
  });

  it('lượt mới mang ảnh chụp: đề đổi thứ tự phương án, chèn câu, sửa câu thì bài làm vẫn y nguyên', async () => {
    const { attemptId } = await call(`/${examId}/attempts`, 'POST', {});
    const qs = await cauDb();
    const chon = Object.fromEntries(qs.map((q, i) => [q.id, [i % 4]]));
    const truoc = await call(`/attempts/${attemptId}/submit-fe`, 'POST', { answers: chon });
    assert.ok(truoc.questions.every((q: Q) => !q.banCu && !q.khongKhoiPhuc));

    // Bản đề mới: chèn một câu ở đầu, đảo phương án câu 1, viết lại câu 2.
    const spec = (await import(path.resolve(`content/exams/${TEP}`))).default;
    const ma = (await prisma.exam.findUnique({ where: { id: examId } }))!.code;
    const moi = structuredClone(spec); const e = moi.exams.find((x: any) => x.code === ma);
    const q0 = e.questions[0]; const n = q0.options.length;
    q0.options = [...q0.options.slice(1), q0.options[0]]; q0.correctIndexes = q0.correctIndexes.map((x: number) => (x + n - 1) % n);
    e.questions[1].prompt = 'Câu này đã được viết lại hoàn toàn để kiểm ảnh chụp đề.';
    e.questions.unshift({ kind: 'MCQ', prompt: 'Câu chèn thêm ở đầu đề', options: [{ text: 'x' }, { text: 'y' }], correctIndexes: [0] });
    e.questions.forEach((q: any) => { delete q.sortOrder; });
    const tep = path.join(tam, 'de.mjs'); writeFileSync(tep, `export default ${JSON.stringify(moi)};`);
    seed(tep);

    const nay = await cauDb();
    assert.equal(nay.length, qs.length + 1);
    assert.equal(nay[1].id, qs[0].id, 'câu 1 cũ giữ nguyên mã dù bị đẩy xuống');
    assert.deepEqual(nay.slice(3).map((q) => q.id), qs.slice(2).map((q) => q.id));

    const sau = await call(`/attempts/${attemptId}`);
    assert.equal(sau.questions.length, qs.length);
    (sau.questions as Q[]).forEach((q, i) => {
      assert.equal(q.id, qs[i].id); assert.deepEqual(q.myAnswer, [i % 4]);
      assert.equal(q.options[i % 4].text, (qs[i].options as { text: string }[])[i % 4].text, `chữ của phương án đã chọn, câu ${i + 1}`);
      assert.deepEqual(q.correctIndexes, qs[i].correctIndexes);
    });
    assert.deepEqual((sau.questions as Q[]).slice(0, 3).map((q) => q.banCu), [true, true, false]);
  });

  it('seed lúc có người đang làm: câu bị thay nội dung được hoãn, nộp xong seed lại mới ghi; seed hai lần không đổi gì', async () => {
    const { attemptId } = await call(`/${examId}/attempts`, 'POST', {});
    const truoc = await cauDb();
    const cauHoi = (q: (typeof truoc)[number]) => ({ kind: q.kind, prompt: q.prompt, options: q.options, correctIndexes: q.correctIndexes, points: Number(q.points), explanation: q.explanation });
    const spec = (await import(path.resolve(`content/exams/${TEP}`))).default;
    const ma = (await prisma.exam.findUnique({ where: { id: examId } }))!.code;
    const e = structuredClone(spec.exams.find((x: any) => x.code === ma)); e.questions = truoc.map(cauHoi);
    e.questions[4] = { ...e.questions[4], prompt: 'Một câu hoàn toàn khác về mạng máy tính', options: [{ text: 'TCP' }, { text: 'UDP' }, { text: 'IP' }, { text: 'ARP' }] };
    const tep = path.join(tam, 'hoan.mjs'); writeFileSync(tep, `export default ${JSON.stringify({ course: spec.course, exams: [e] })};`);
    const gon = (ds: typeof truoc) => ds.map((q) => [q.id, q.prompt, q.options, q.correctIndexes]);
    seed(tep);
    assert.deepEqual(gon(await cauDb()), gon(truoc), 'đang có người làm ⇒ chưa đụng câu bị thay');
    const chon = Object.fromEntries(truoc.map((q) => [q.id, [0]]));
    await call(`/attempts/${attemptId}/submit-fe`, 'POST', { answers: chon });
    seed(tep);
    const nay = await cauDb();
    assert.equal(nay[4].prompt, 'Một câu hoàn toàn khác về mạng máy tính'); assert.equal(nay[4].id, truoc[4].id);
    seed(tep);
    assert.deepEqual(gon(await cauDb()), gon(nay));
    const d = await call(`/attempts/${attemptId}`);
    assert.equal(d.questions[4].prompt, truoc[4].prompt); assert.equal(d.questions[4].banCu, true);
  });

  it('đang thi dở: API xem lại không trả đáp án, lời giải, bài mẫu, tiêu chí; nộp xong mới có', async () => {
    const LO = /MAT_LOI_GIAI|MAT_BAI_MAU|MAT_TIEU_CHI|MAT_NHAN_XET/;
    const de = await prisma.exam.create({ data: { courseId, kind: 'FE', code: `${tag}-kin`, title: 'Kín', isPublished: true, questions: { create: [
      { kind: 'MCQ', sortOrder: 0, prompt: 'Chọn hai', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }], correctIndexes: [0, 2], explanation: 'MAT_LOI_GIAI' },
      { kind: 'WRITE', sortOrder: 1, prompt: 'Viết', sampleSolution: 'MAT_BAI_MAU', rubric: [{ criterion: 'MAT_TIEU_CHI', maxScore: 1 }], explanation: 'MAT_LOI_GIAI' }] } }, include: { questions: true } });
    const mcq = de.questions.find((q) => q.kind === 'MCQ')!;
    const kin = (d: any, ten: string) => {
      assert.doesNotMatch(JSON.stringify(d), LO, ten);
      for (const q of d.questions) assert.ok(!q.correctIndexes?.length, `${ten}: lộ đáp án câu ${q.id}`);
    };
    // Phòng CuongMini trước: đang thi tính giờ thì phòng đó khoá (khoaDeDangThi.ts, test ở exam.phongOn.db.test.ts).
    for (const aiAssisted of [true, false]) {
      const bd = await call(`/${de.id}/attempts`, 'POST', { aiAssisted });
      assert.doesNotMatch(JSON.stringify(bd), LO);
      await call(`/attempts/${bd.attemptId}/progress`, 'PUT', { answers: { [mcq.id]: [1] }, flags: [], idx: 0 });
      const d = await call(`/attempts/${bd.attemptId}`);
      kin(d, aiAssisted ? 'CuongMini' : 'thi thật');
      assert.deepEqual(d.attempt.feedback, {}); assert.equal(d.chapterStats, null);
      assert.deepEqual(d.questions[0].myAnswer, [1], 'bài đang làm vẫn đọc lại được');
      assert.ok(Array.isArray(d.questions[0].correctIndexes), 'app cũ cần đúng kiểu mảng');
      const lai = await call(`/${de.id}/attempts`, 'POST', { aiAssisted });
      assert.equal(lai.resumed, true); assert.deepEqual(lai.saved.answers, { [mcq.id]: [1] }); assert.doesNotMatch(JSON.stringify(lai), LO);
      if (aiAssisted) assert.deepEqual((await call(`/attempts/${bd.attemptId}/ai/reveal`, 'POST', { questionId: mcq.id })).correctIndexes, [0, 2], 'phòng CuongMini vẫn xem đáp án từng câu');
    }
    kin(await call(`/${de.id}/take`), 'chi tiết đề');
    assert.doesNotMatch(JSON.stringify(await call('/attempts/mine?status=IN_PROGRESS')), LO);

    // Lượt mô phỏng đọc qua cùng đường.
    const chung = { courseCode: 'FER202', thangDiem: 10, diemDat: 4 };
    const papers = [
      { ...chung, loai: 'FE', phanBo: [], cau: [{ id: -5, prompt: 'x', imageUrl: null, options: [{ text: 'a' }], correctIndexes: [0], explanation: 'MAT_LOI_GIAI', nhom: 'khac', nhomTen: '', clo: [], points: 1 }] },
      { ...chung, loai: 'PE', title: 'PE', code: null, cau: [{ id: 1, prompt: 'x', imageUrl: null, points: 10, rubric: [{ id: 'a', criterion: 'MAT_TIEU_CHI', maxScore: 10 }], sampleSolution: 'MAT_BAI_MAU' }] },
    ];
    for (const paper of papers) {
      const a = await prisma.examAttempt.create({ data: { userId, examId: de.id, status: 'IN_PROGRESS', mode: 'MOCK_EXAM', paper, feedback: { ghi: 'MAT_NHAN_XET' } } });
      kin(await call(`/attempts/${a.id}`), `mô phỏng ${paper.loai}`);
      await prisma.examAttempt.update({ where: { id: a.id }, data: { status: 'GRADED' } });
      assert.match(JSON.stringify(await call(`/attempts/${a.id}`)), LO, `mô phỏng ${paper.loai} nộp rồi thì có`);
    }

    // Hết giờ không nộp: máy chủ thu bài đã tự lưu rồi chấm (23/12/2026), có chụp đề, xem lại có đáp án.
    const cu = await prisma.examAttempt.findFirst({ where: { examId: de.id, status: 'IN_PROGRESS', aiAssisted: false, mode: 'STANDARD' } });
    await prisma.examAttempt.update({ where: { id: cu!.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await call(`/${de.id}/attempts`, 'POST', {});
    await prisma.examQuestion.update({ where: { id: mcq.id }, data: { prompt: 'Nay là câu khác hẳn', options: [{ text: 'x' }, { text: 'y' }, { text: 'z' }] } });
    const het = await call(`/attempts/${cu!.id}`);
    assert.equal(het.attempt.status, 'GRADED'); assert.equal(het.questions[0].prompt, 'Chọn hai'); assert.deepEqual(het.questions[0].myAnswer, [1]);
    assert.deepEqual(het.questions[0].correctIndexes, [0, 2]); assert.match(JSON.stringify(het), LO);
  });

  it('danh sách lượt thi không kéo theo ảnh chụp đề', async () => {
    const ds = await call('/attempts/mine');
    assert.ok(ds.length >= 3); assert.ok(!JSON.stringify(ds).includes('deChup'));
  });
});
