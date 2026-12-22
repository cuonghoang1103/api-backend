/**
 * Trả thứ tự phương án về đúng ảnh đề gốc (WEB-52) mà lượt thi cũ vẫn hiện đúng phương án đã chọn, điểm không đổi.
 * Seed thật qua ba bản đề: trước đợt xếp đáp án 22/12 · sau đợt đó · bản đang ở content/exams.
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/routes/exam.anhGoc.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';

const RUN = process.env.WORK_DB_TEST === '1' && !!process.env.DATABASE_URL
  && !(await prisma.course.findFirst({ where: { courseCode: { in: ['MAD101', 'MAE101', 'CEA201'] } }, select: { id: true } }).catch(() => true));
const tag = `ag${Date.now().toString(36)}`;
const DOT1 = '101f771b0'; // commit xếp lại vị trí đáp án (WEB-23)
const coGit = (() => { try { execFileSync('git', ['cat-file', '-e', `${DOT1}~1`], { stdio: 'ignore' }); return true; } catch { return false; } })();
type Cau = { prompt: string; options: { text: string }[]; correctIndexes: number[]; sortOrder?: number };

describe('Thứ tự phương án theo ảnh gốc', { skip: !RUN ? 'cần CSDL tạm (WORK_DB_TEST=1), chưa có môn MAD101/MAE101/CEA201' : false }, () => {
  let base = ''; let server: import('node:http').Server; let token = ''; let userId = 0; const khoa: number[] = [];
  const tam = mkdtempSync(path.join(os.tmpdir(), 'anh-goc-'));
  symlinkSync(path.resolve('content/exams/_lib'), path.join(tam, '_lib'));
  const call = async (p: string, method = 'GET', body?: unknown) => {
    const r = await fetch(`${base}/api/v1/exams${p}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json() as any; assert.equal(r.status, 200, JSON.stringify(j).slice(0, 300)); return j.data;
  };
  /** Chỉ seed MỘT đề của tệp, cho nhanh. */
  const seed = (spec: any, ma: string, ten: string) => {
    const tep = path.join(tam, `${ten}.mjs`);
    writeFileSync(tep, `export default ${JSON.stringify({ course: spec.course, exams: spec.exams.filter((e: any) => e.code === ma) })};`);
    return execFileSync('node', ['scripts/academy-seed-exam.mjs', '--file', tep, '--apply'], { encoding: 'utf8' });
  };
  const tuGit = async (sha: string, tep: string) => {
    const f = path.join(tam, `git-${sha.replace(/\W/g, '')}-${tep}`);
    writeFileSync(f, execFileSync('git', ['show', `${sha}:content/exams/${tep}`], { maxBuffer: 1 << 28 }));
    return (await import(f)).default;
  };

  before(async () => {
    const { default: exam } = await import('./exam.routes.js');
    const app = express(); app.use(express.json({ limit: '5mb' })); app.use('/api/v1/exams', exam); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const u = await prisma.user.create({ data: { username: tag, email: `${tag}@example.com` } }); userId = u.id;
    token = jwt.sign({ userId, username: tag, email: u.email, roles: [], roleVersion: Number(u.roleVersion ?? 0) }, config.jwtSecret);
    for (const c of ['MAD101', 'MAE101', 'CEA201']) khoa.push((await prisma.course.create({ data: { title: c, slug: `${tag}-${c.toLowerCase()}`, courseCode: c, academyType: 'FPT' } })).id);
  });
  after(async () => {
    rmSync(tam, { recursive: true, force: true });
    await prisma.course.deleteMany({ where: { id: { in: khoa } } });
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    server?.close(); await prisma.$disconnect();
  });

  /** Dựng lại bản trước khi sửa: xếp phương án câu `i` theo `cu` (cu[vị trí cũ] = vị trí trong bản hiện tại). */
  const banTruoc = (spec: any, ma: string, i: number, cu: number[]) => {
    const s = structuredClone(spec); const q: Cau = s.exams.find((e: any) => e.code === ma).questions[i];
    q.options = cu.map((k) => q.options[k]); q.correctIndexes = q.correctIndexes.map((d) => cu.indexOf(d));
    return s;
  };

  const kichBan = async (ma: string, ban: Array<{ spec: any; nopLuc: string }>) => {
    const luot: { id: number; ten: string; chon: string[]; diem: string }[] = [];
    let examId = 0;
    for (const [k, b] of ban.entries()) {
      seed(b.spec, ma, `${ma}-${k}`);
      examId = (await prisma.exam.findFirst({ where: { code: ma, courseId: { in: khoa } } }))!.id;
      const qs = await prisma.examQuestion.findMany({ where: { examId }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
      const chonCua = (i: number) => { const n = (qs[i].options as unknown[]).length; return [(i + k + 1) % n]; };
      const chuChon = qs.map((q, i) => (q.options as { text: string }[])[chonCua(i)[0]].text);
      const bang = (a: number[], c: number[]) => a.join() === [...c].sort((x, y) => x - y).join();
      const them = async (ten: string, maCau: (i: number) => number, luc: string) => {
        const per = qs.map((q, i) => ({ questionId: maCau(i), kind: 'MCQ', points: 1, selected: chonCua(i), correct: bang(chonCua(i), q.correctIndexes) }));
        const dung = per.filter((p) => p.correct).length;
        const a = await prisma.examAttempt.create({ data: { userId, examId, status: 'GRADED', startedAt: new Date(luc), submittedAt: new Date(luc), score: dung, maxScore: qs.length, passed: false,
          answers: Object.fromEntries(per.map((p) => [String(p.questionId), p.selected])), feedback: { perQuestion: per, correctCount: dung, total: per.length } } });
        luot.push({ id: a.id, ten, chon: chuChon, diem: String(a.score) });
      };
      // Lượt trước 09/11: mã câu không còn. Chỉ có ở bản đầu.
      if (k === 0) await them('mã câu đã mất', (i) => 8_000_000 + i, '2026-10-20T02:00:00Z');
      if (k < ban.length - 1) await them(`bản ${k}, chưa có ảnh chụp`, (i) => qs[i].id, b.nopLuc);
      const { attemptId } = await call(`/${examId}/attempts`, 'POST', {});
      await call(`/attempts/${attemptId}/submit-fe`, 'POST', { answers: Object.fromEntries(qs.map((q, i) => [q.id, chonCua(i)])) });
      luot.push({ id: attemptId, ten: `bản ${k}, có ảnh chụp`, chon: chuChon, diem: String((await prisma.examAttempt.findUnique({ where: { id: attemptId } }))!.score) });
    }
    const cuoi = ban.at(-1)!;
    for (const l of luot) {
      const d = await call(`/attempts/${l.id}`);
      assert.equal(d.soKhongKhoiPhuc ?? 0, 0, `${ma} · ${l.ten}: có câu không khôi phục được`);
      assert.deepEqual(d.questions.map((q: any) => q.options[q.myAnswer[0]].text), l.chon, `${ma} · ${l.ten}: chữ của phương án đã chọn`);
      assert.equal(String((await prisma.examAttempt.findUnique({ where: { id: l.id } }))!.score), l.diem, `${ma} · ${l.ten}: điểm`);
      const theoMa = new Map(d.attempt.feedback.perQuestion.map((p: any) => [p.questionId, p.correct]));
      for (const q of d.questions) assert.equal(theoMa.get(q.id), q.myAnswer.join() === [...q.correctIndexes].sort().join(), `${ma} · ${l.ten}: đúng/sai khớp đáp án đang hiện`);
    }
    // Seed lần hai không đổi gì, kể cả lượt thi.
    const chup = async () => JSON.stringify([await prisma.examQuestion.findMany({ where: { examId }, orderBy: { id: 'asc' } }), await prisma.examAttempt.findMany({ where: { examId }, orderBy: { id: 'asc' } })], (k, v) => (k === 'updatedAt' ? undefined : v));
    const truoc = await chup(); const log = seed(cuoi.spec, ma, `${ma}-lai`);
    assert.doesNotMatch(log, /đã đổi thứ tự/); assert.equal(await chup(), truoc, `${ma}: seed lần hai`);
    return luot.length;
  };

  const nay = async (tep: string) => (await import(path.resolve(`content/exams/${tep}`))).default;
  it('MAD101 PT1-D6 câu 1: B = (iv), E = (ii) như ảnh', async () => {
    const s = await nay('MAD101-PT.mjs'); const q: Cau = s.exams.find((e: any) => e.code === 'PT1-D6').questions[0];
    assert.deepEqual(q.options.map((o) => o.text.split('|||')[0]), ['(i)', '(iv)', 'None of the other choices is correct', '(iii)', '(ii)']);
    assert.deepEqual(q.correctIndexes, [1]);
    assert.equal(await kichBan('PT1-D6', [{ spec: banTruoc(s, 'PT1-D6', 0, [0, 4, 2, 3, 1]), nopLuc: '2026-12-22T03:00:00Z' }, { spec: s, nopLuc: '' }]), 4);
  });
  it('MAE101 D29 câu 50: (iv), (i), (ii), (iii) như ảnh', async () => {
    const s = await nay('MAE101-FE29.mjs');
    assert.equal(await kichBan('D29', [{ spec: banTruoc(s, 'D29', 49, [1, 2, 3, 0]), nopLuc: '2026-12-22T03:00:00Z' }, { spec: s, nopLuc: '' }]), 4);
  });
  it('CEA201 FE-D10 (đề tự soạn, có xếp lại ngày 22/12): lượt trước, giữa và sau đều đúng', { skip: coGit ? false : `kho không có ${DOT1}` }, async () => {
    assert.equal(await kichBan('FE-D10', [{ spec: await tuGit(`${DOT1}~1`, 'CEA201.mjs'), nopLuc: '2026-12-21T03:00:00Z' }, { spec: await tuGit(DOT1, 'CEA201.mjs'), nopLuc: '2026-12-22T03:00:00Z' }, { spec: await nay('CEA201.mjs'), nopLuc: '' }]), 6);
  });
});
