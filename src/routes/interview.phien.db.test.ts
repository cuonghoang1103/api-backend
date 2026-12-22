/**
 * Phiên phỏng vấn: xoá phiên (WEB-49), tự chấm bỏ trống không thành 0/100 (WEB-24) — HTTP + Postgres thật.
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/routes/interview.phien.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `pv${Date.now().toString(36)}`;

describe('Phiên phỏng vấn', { skip: !RUN }, () => {
  let base = ''; let server: import('node:http').Server; let trackId = 0;
  const nguoi: { id: number; token: string }[] = [];
  const call = async (u: number, p: string, method = 'GET', body?: unknown) => {
    const r = await fetch(`${base}/api/v1/interview${p}`, { method, headers: { 'Content-Type': 'application/json', ...(nguoi[u] ? { Authorization: `Bearer ${nguoi[u].token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, data: ((await r.json().catch(() => ({}))) as any).data };
  };
  const phien = async (u: number) => (await prisma.interviewSession.create({ data: { userId: nguoi[u].id, trackId, level: 'JUNIOR', turns: { create: [{ order: 0, questionText: 'Event loop là gì?' }] } } as never })).id;

  before(async () => {
    const { default: r } = await import('./interview.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/interview', r); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const t of ['a', 'b']) {
      const u = await prisma.user.create({ data: { username: `${tag}_${t}`, email: `${tag}_${t}@example.com` } });
      nguoi.push({ id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: Number(u.roleVersion ?? 0) }, config.jwtSecret) });
    }
    trackId = (await prisma.interviewTrack.create({ data: { slug: tag, name: tag, domain: { create: { slug: tag, name: tag } } } as never })).id;
  });
  after(async () => {
    await prisma.interviewSession.deleteMany({ where: { trackId } });
    await prisma.interviewTrack.deleteMany({ where: { id: trackId } });
    await prisma.interviewDomain.deleteMany({ where: { slug: tag } });
    await prisma.user.deleteMany({ where: { id: { in: nguoi.map((n) => n.id) } } });
    server?.close(); await prisma.$disconnect();
  });

  it('bỏ qua phần tự chấm ⇒ báo cáo không có "0/100", kiểu điểm là phủ ý, không đề xuất tuyển', async () => {
    const id = await phien(0);
    assert.equal((await call(0, `/sessions/${id}/turns/0/answer`, 'POST', { answer: 'Vòng lặp sự kiện giúp Node xử lý nhiều việc trên một luồng.' })).status, 200);
    assert.equal((await call(0, `/sessions/${id}/turns/0/self-assess`, 'POST', { ratings: {} })).status, 200);
    assert.equal((await call(0, `/sessions/${id}/finish`, 'POST', {})).status, 200);
    const { data } = await call(0, `/sessions/${id}/report`);
    assert.equal(data.kieuDiem, 'PHU_Y');
    assert.equal(data.report.scoreBreakdown.self, null);
    assert.equal(data.report.hireRecommendation, null);
    assert.equal((await call(0, '/history')).data.find((s: any) => s.id === id).kieuDiem, 'PHU_Y');
    // Báo cáo cũ đã ghi self = 0 trong CSDL ⇒ đọc ra vẫn là "chưa tự chấm".
    await prisma.interviewReport.update({ where: { sessionId: id }, data: { scoreBreakdown: { ...data.report.scoreBreakdown, self: 0, divergence: -40 } } });
    assert.equal((await call(0, `/sessions/${id}/report`)).data.report.scoreBreakdown.self, null);
  });

  it('câu nói NGƯỢC đủ thuật ngữ: không con số nào của máy lọt ra báo cáo hay lịch sử; người học tự cho điểm mới có điểm', async () => {
    // Câu 3 của phiên 53 trên cuongthai.com, từng được "Phủ ý 85%" (WEB-24).
    const NGUOC = 'setTimeout(fn,0) chạy trước Promise vì macrotask được ưu tiên hơn hàng microtask. Microtask chỉ chạy khi không còn macrotask nào trong event loop.';
    const dom = await prisma.interviewTrack.findUniqueOrThrow({ where: { id: trackId } });
    const topic = await prisma.interviewTopic.create({ data: { slug: tag, name: tag, trackId: dom.id } as never });
    const q = await prisma.interviewQuestion.create({ data: {
      topicId: topic.id, level: 'JUNIOR', type: 'CONCEPTUAL', body: `${tag} Thứ tự setTimeout và Promise?`, status: 'PUBLISHED',
      referenceAnswer: 'Callback của Promise nằm ở hàng microtask, chạy hết trước khi event loop lấy macrotask kế tiếp như setTimeout.',
      mustMention: ['microtask', 'macrotask', 'event loop'], shouldMention: ['min-heap'], redFlags: [], rubric: [{ id: 'c1', criterion: 'Đúng thứ tự', weight: 100 }],
    } as never });
    const id = (await prisma.interviewSession.create({ data: { userId: nguoi[0].id, trackId, level: 'JUNIOR', turns: { create: [{ order: 0, questionText: q.body, questionId: q.id }] } } as never })).id;
    assert.equal((await call(0, `/sessions/${id}/turns/0/answer`, 'POST', { answer: NGUOC })).status, 200);
    assert.equal((await call(0, `/sessions/${id}/finish`, 'POST', {})).status, 200);
    // Giả làm phiên CŨ: lời khuyên có số, xếp loại, tự chấm 0.
    await prisma.interviewReport.update({ where: { sessionId: id }, data: { letterGrade: 'B', overallScore: 85, actionableAdvice: '**Phủ ý thấp nhất:** Node (85/100)' } });
    const soTruoc = JSON.stringify(await prisma.interviewReport.findUnique({ where: { sessionId: id } }));
    const xem = async () => (await call(0, `/sessions/${id}/report`)).data;
    let d = await xem();
    assert.deepEqual([d.kieuDiem, d.diemTuCham, d.report.letterGrade, d.report.hireRecommendation], ['PHU_Y', null, null, null]);
    assert.doesNotMatch(d.report.actionableAdvice, /\d+\s*(%|\/)/);
    const c = d.turns[0];
    assert.equal(c.deterministicScore.score, null);
    assert.equal(c.turnScore?.deterministic ?? null, null);
    assert.ok(c.deterministicScore.mustHit.includes('microtask') && c.deterministicScore.shouldMiss.includes('min-heap'));
    assert.match(c.referenceAnswer, /microtask/);
    const ls = async () => (await call(0, '/history')).data.find((s: any) => s.id === id);
    assert.deepEqual([(await ls()).overallScore, (await ls()).letterGrade, (await ls()).diemTuCham], [null, null, null]);
    // Tự chấm ngay trong báo cáo cũ ⇒ có điểm, của người học.
    assert.equal((await call(0, `/sessions/${id}/turns/0/self-assess`, 'POST', { ratings: { c1: 1 } })).status, 200);
    d = await xem();
    assert.deepEqual([d.diemTuCham, d.report.scoreBreakdown.self, d.report.scoreBreakdown.divergence, (await ls()).diemTuCham], [25, 25, null, 25]);
    assert.equal(JSON.stringify(await prisma.interviewReport.findUnique({ where: { sessionId: id } })), soTruoc, 'xem báo cáo không sửa dữ liệu cũ');
    // Câu đã được AI chấm: tự chấm thêm không đè điểm AI.
    await prisma.interviewTurn.updateMany({ where: { sessionId: id }, data: { turnScore: { final: 91, grade: 'A' } } });
    await call(0, `/sessions/${id}/turns/0/self-assess`, 'POST', { ratings: { c1: 2 } });
    d = await xem();
    assert.deepEqual([d.kieuDiem, d.turns[0].turnScore.final, d.report.letterGrade], ['CHAM', 91, 'B']);
    await prisma.interviewSession.delete({ where: { id } });
    await prisma.interviewQuestion.delete({ where: { id: q.id } });
    await prisma.interviewTopic.delete({ where: { id: topic.id } });
  });

  it('xoá phiên: chỉ chủ phiên, câu trả lời và báo cáo đi theo', async () => {
    const id = await phien(0);
    assert.ok([403, 404].includes((await call(1, `/sessions/${id}`, 'DELETE')).status));
    assert.equal((await call(9, `/sessions/${id}`, 'DELETE')).status, 401);
    assert.equal(await prisma.interviewSession.count({ where: { id } }), 1);
    assert.equal((await call(0, `/sessions/${id}`, 'DELETE')).status, 200);
    assert.equal(await prisma.interviewSession.count({ where: { id } }), 0);
    assert.equal(await prisma.interviewTurn.count({ where: { sessionId: id } }), 0);
    assert.equal((await call(0, `/sessions/${id}`, 'DELETE')).status, 404);
  });
});
