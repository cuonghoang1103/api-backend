/**
 * Ẩn câu khỏi đề bằng `an: true` (scripts/_exam-cau-an.mjs) — HTTP + Postgres thật. Không có CSDL ⇒ tự bỏ qua.
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/routes/exam.cauAn.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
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

const RUN = process.env.WORK_DB_TEST === '1' && !!process.env.DATABASE_URL && !(await prisma.course.findFirst({ where: { courseCode: 'MAD101' }, select: { id: true } }).catch(() => true));
const tag = `an${Date.now().toString(36)}`;
const BI = 'CAUBIMAT'; // có trong mọi câu bị ẩn: không câu trả lời nào của API được chứa chữ này

describe('Ẩn câu bằng an: true', { skip: !RUN ? 'cần CSDL tạm (WORK_DB_TEST=1), chưa có môn MAD101' : false }, () => {
  let base = ''; let server: import('node:http').Server; let token = ''; let userId = 0; let courseId = 0; let examId = 0; let sectionId = 0; let ma: number[] = [];
  const tam = mkdtempSync(path.join(os.tmpdir(), 'cau-an-'));
  const tho = async (p: string, method = 'GET', body?: unknown) => {
    const r = await fetch(`${base}/api/v1/exams${p}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, chu: await r.text() };
  };
  const call = async (p: string, method = 'GET', body?: unknown) => { const r = await tho(p, method, body); assert.equal(r.status, 200, `${p} ${r.chu.slice(0, 300)}`); return JSON.parse(r.chu).data; };
  const cau = (i: number, an: boolean) => ({ kind: 'MCQ', points: 1, prompt: `${[1, 3].includes(i) ? BI : 'CAUTHUONG'} số ${i}: nội dung đủ dài để bộ nạp phân biệt được câu ${'abcdef'[i]}${'uvwxyz'[i]}`, options: ['p', 'q', 'r', 's'].map((x) => ({ text: `${x}${i}` })), correctIndexes: [i % 4], ...(an ? { an: true } : {}) });
  const seed = (an: number[], o: { bo?: number[]; thu?: boolean } = {}) => {
    const tep = path.join(tam, 'de.mjs');
    writeFileSync(tep, `export default ${JSON.stringify({ course: { slug: `${tag}-mad101` }, exams: [{ kind: 'FE', code: 'AN1', title: 'Đề thử', totalPoints: 10, questions: [0, 1, 2, 3, 4, 5].filter((i) => !o.bo?.includes(i)).map((i) => cau(i, an.includes(i))) }] })};`);
    const r = spawnSync('node', ['scripts/academy-seed-exam.mjs', '--file', tep, ...(o.thu ? [] : ['--apply'])], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout + r.stderr;
  };
  const chup = async () => JSON.stringify([
    await prisma.examQuestion.findMany({ where: { exam: { courseId } }, orderBy: { id: 'asc' }, select: { id: true, examId: true, sortOrder: true, prompt: true } }),
    await prisma.examQuestionBookmark.findMany({ where: { userId }, orderBy: { id: 'asc' }, select: { id: true, questionId: true, examId: true, note: true } }),
    await prisma.examQuestionComment.findMany({ where: { userId }, orderBy: { id: 'asc' }, select: { id: true, questionId: true, examId: true } }),
    await prisma.exam.findMany({ where: { courseId }, orderBy: { id: 'asc' }, select: { id: true, code: true, isPublished: true } })]);
  const trongDe = async () => (await prisma.examQuestion.findMany({ where: { examId }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }], select: { id: true } })).map((q) => q.id);

  before(async () => {
    const { default: exam } = await import('./exam.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/exams', exam); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const u = await prisma.user.create({ data: { username: tag, email: `${tag}@example.com` } }); userId = u.id;
    token = jwt.sign({ userId, username: tag, email: u.email, roles: [], roleVersion: Number(u.roleVersion ?? 0) }, config.jwtSecret);
    courseId = (await prisma.course.create({ data: { title: 'MAD101', slug: `${tag}-mad101`, courseCode: 'MAD101', academyType: 'FPT' } })).id;
    sectionId = (await prisma.courseSection.create({ data: { courseId, title: 'Chapter 1|||Chương 1', sortOrder: 1 } })).id;
    seed([]); examId = (await prisma.exam.findFirstOrThrow({ where: { courseId } })).id; ma = await trongDe(); assert.equal(ma.length, 6);
    await prisma.examQuestion.updateMany({ where: { examId }, data: { sectionId } });
    for (const i of [1, 2]) await call(`/questions/${ma[i]}/bookmark`, 'POST', { note: `ghi chú ${i}` });
    await call(`/questions/${ma[1]}/comments`, 'POST', { content: 'bình luận câu 1' });
  });
  after(async () => {
    rmSync(tam, { recursive: true, force: true });
    if (courseId) await prisma.course.delete({ where: { id: courseId } }).catch(() => {});
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    server?.close(); await prisma.$disconnect();
  });

  it('đang có người thi: hoãn; nộp xong nạp lại mới ẩn; câu, dấu trang, bình luận giữ nguyên mã', async () => {
    const goc = await chup(); const { attemptId } = await call(`/${examId}/attempts`, 'POST', {});
    assert.match(seed([1, 3]), /2 câu ẩn đi.*HOÃN/); assert.deepEqual(await trongDe(), ma);
    const r = await call(`/attempts/${attemptId}/submit-fe`, 'POST', { answers: Object.fromEntries(ma.map((id, i) => [id, [i % 4]])) }); assert.equal(r.attempt.score, 10);
    seed([1, 3]);
    assert.deepEqual(await trongDe(), [ma[0], ma[2], ma[4], ma[5]]);
    const kho = await prisma.exam.findFirstOrThrow({ where: { courseId, code: `AN-${examId}` }, include: { questions: { orderBy: { sortOrder: 'asc' } } } });
    assert.deepEqual([kho.isPublished, kho.source, kho.questions.map((q) => q.id)], [false, 'CAU_AN', [ma[1], ma[3]]]);
    assert.equal(await prisma.examQuestionBookmark.count({ where: { userId } }), 2); assert.equal(await prisma.examQuestionComment.count({ where: { questionId: ma[1] } }), 1);
    const lai = await call(`/attempts/${attemptId}`); assert.equal(lai.questions.length, 6, 'lượt đã nộp vẫn xem lại đủ câu'); assert.equal(lai.attempt.score, 10);
    // Nạp lại nhiều lần: y nguyên.
    const mot = await chup(); assert.doesNotMatch(seed([1, 3]), /câu ẩn đi|XOÁ/); assert.equal(await chup(), mot);
    // Bỏ `an`: về đúng đề cũ, đúng chỗ. Chỉ khác lúc đầu ở chỗ còn một đề kho rỗng.
    assert.match(seed([]), /2 câu hiện lại/); assert.deepEqual(await trongDe(), ma);
    const [a, b] = [JSON.parse(goc), JSON.parse(await chup())]; assert.deepEqual(b.slice(0, 3), a.slice(0, 3)); assert.equal(b[3].length, a[3].length + 1);
    seed([1, 3]); assert.equal(await chup(), mot);
  });

  it('không lối nào lộ đề kho, kể cả khi admin lỡ xuất bản nó', async () => {
    const kho = await prisma.exam.findFirstOrThrow({ where: { courseId, code: `AN-${examId}` } });
    for (const lo of [false, true]) {
      await prisma.exam.update({ where: { id: kho.id }, data: { isPublished: lo } });
      for (const p of ['/', '/subjects', '/subjects/mine', '/subjects/MAD101/papers', `/practice/section-counts/${courseId}`, `/practice/by-section/${sectionId}/summary`, `/practice/by-section/${sectionId}`, `/practice/by-section/${sectionId}/practical`,
        `/course/${courseId}`, `/${examId}/take`, '/bookmarks/questions', '/bookmarks/exams', '/mo-phong/mon', '/mo-phong/MAD101/overview']) {
        const r = await tho(p); assert.ok([200, 404].includes(r.status), `${p} ${r.status} ${r.chu.slice(0, 200)}`);
        assert.ok(!r.chu.includes(BI) && !r.chu.includes(`AN-${examId}`) && !r.chu.includes('Câu đã ẩn'), `${p} lộ câu đã ẩn`);
      }
      for (const [p, m] of [[`/${kho.id}/take`, 'GET'], [`/${kho.id}/attempts`, 'POST']] as const) assert.equal((await tho(p, m, m === 'POST' ? {} : undefined)).status, 404);
      const ds = await call('/subjects/MAD101/papers'); assert.deepEqual(ds.de.map((d: { id: number; soCau: number }) => [d.id, d.soCau]), [[examId, 4]]);
      assert.equal((await call('/bookmarks/questions')).length, 1, 'sổ tay chỉ còn câu đang hiện');
      const { getAboutStats } = await import('../services/aboutStats.service.js'); assert.equal((await getAboutStats()).examQuestions, await prisma.examQuestion.count({ where: { examId: { not: kho.id } } }));
      const { layNganHang } = await import('../services/exam/moPhong.service.js'); assert.ok(!JSON.stringify(await layNganHang(courseId)).includes(BI));
    }
    await prisma.exam.update({ where: { id: kho.id }, data: { isPublished: false } });
  });

  it('điểm sau khi ẩn vẫn trên thang 10', async () => {
    const { attemptId } = await call(`/${examId}/attempts`, 'POST', {}); const con = await trongDe();
    const r = await call(`/attempts/${attemptId}/submit-fe`, 'POST', { answers: Object.fromEntries(con.map((id) => [id, [ma.indexOf(id) % 4]])) });
    assert.deepEqual([r.questions.length, r.attempt.score, r.attempt.maxScore], [4, 10, 10]);
  });

  it('bỏ hẳn câu khỏi tệp: cảnh báo tên đề và số câu có dấu trang hay bình luận, cả khi chạy thử', async () => {
    const truoc = await chup();
    for (const thu of [true, false]) { const ra = seed([3], { bo: [1], thu }); assert.match(ra, /MAD101 AN1: 1 câu .*SẼ BỊ XOÁ/); assert.match(ra, /1 câu trong đó có dấu trang hoặc bình luận \(1 dấu trang mất hẳn, 1 bình luận/); if (thu) assert.equal(await chup(), truoc, 'chạy thử không đụng gì'); }
    assert.equal(await prisma.examQuestion.count({ where: { id: ma[1] } }), 0); assert.doesNotMatch(seed([3], { bo: [1] }), /XOÁ/);
  });
});
