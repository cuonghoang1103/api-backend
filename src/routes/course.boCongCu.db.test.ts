/**
 * 🧰 Bài "Bộ công cụ" (lesson_type TOOLKIT) đứng NGOÀI tiến độ: thêm vào khoá đã học xong thì phần trăm, trạng thái và
 * chứng nhận không đổi; đánh dấu xong bài đó cũng không cộng gì. Kèm GET /bo-cong-cu.
 *   WORK_DB_TEST=1 npx tsx --test src/routes/course.boCongCu.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `bcc-${randomBytes(3).toString('hex')}`;

describe('Bài Bộ công cụ không tính vào tiến độ', { skip: !RUN }, () => {
  let base = '', server: import('node:http').Server, uid = 0, khoa = 0, tk = '', certXong: string | undefined;
  const bai: Record<string, number> = {};
  const goi = async (p: string, body?: unknown) => {
    const r = await fetch(`${base}${p}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tk}` }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as any };
  };
  const xong = async (id: number) => {
    const r = await goi(`/api/v1/courses/${khoa}/progress`, { lessonId: id, isCompleted: true });
    assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body.data;
  };
  const ghiDanh = async () => (await goi('/api/v1/courses/my')).body.data.find((e: any) => e.courseId === khoa);

  before(async () => {
    const app = express(); app.use(express.json());
    app.use('/api/v1/bo-cong-cu', (await import('./boCongCu.routes.js')).default);
    app.use('/api/v1/courses', (await import('./course.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const u = await prisma.user.create({ data: { username: tag.replace('-', '_'), email: `${tag}@example.com`, password: 'x' } }); uid = u.id;
    tk = jwt.sign({ userId: uid, username: u.username, email: u.email, roles: [], roleVersion: 0 }, config.jwtSecret);
    const c = await prisma.course.create({ data: { slug: tag, title: tag, status: 'PUBLISHED', isPublished: true, accessType: 'FREE', isFree: true, totalLessons: 2,
      sections: { create: [{ title: 'Chương 0', sortOrder: 0, lessons: { create: [
        { title: 'a', slug: `${tag}-a`, sortOrder: 0, isPublished: true, lessonType: 'VIDEO' }, { title: 'bo', slug: `bo-cong-cu-${tag}`, sortOrder: 1, isPublished: true, lessonType: 'TOOLKIT' }, { title: 'b', slug: `${tag}-b`, sortOrder: 2, isPublished: true, lessonType: 'VIDEO' },
      ] } }] }, enrollments: { create: { userId: uid } } } as any, include: { sections: { include: { lessons: true } } } });
    khoa = c.id; for (const l of (c as any).sections[0].lessons) bai[l.title] = l.id;
  });
  after(async () => { await prisma.certificate.deleteMany({ where: { courseId: khoa } }); await prisma.course.deleteMany({ where: { slug: tag } }); await prisma.user.deleteMany({ where: { id: uid } }); server?.close(); await prisma.$disconnect(); });

  it('hai bài cùng một video giảng ⇒ bài sau chỉ về bài trước, bài trước không báo gì', async () => {
    const url = `https://media.example.test/${tag}.mp4`;
    for (const id of [bai.a!, bai.bo!]) await prisma.lessonDetail.upsert({ where: { lessonId: id }, create: { lessonId: id, videoUrlVi: url }, update: { videoUrlVi: url } });
    assert.deepEqual((await goi(`/api/v1/courses/${khoa}/lessons/${bai.bo}`)).body.data.videoChungVoi, { id: bai.a, title: 'a' });
    assert.equal((await goi(`/api/v1/courses/${khoa}/lessons/${bai.a}`)).body.data.videoChungVoi, null);
    await prisma.lessonDetail.updateMany({ where: { lessonId: bai.bo! }, data: { videoUrlVi: `${url}2` } });
    assert.equal((await goi(`/api/v1/courses/${khoa}/lessons/${bai.bo}`)).body.data.videoChungVoi, null);
    await prisma.lessonDetail.deleteMany({ where: { lessonId: { in: [bai.a!, bai.bo!] } } });
  });

  it('đánh dấu xong riêng bài Bộ công cụ ⇒ vẫn 0 %', async () => {
    const r = await xong(bai.bo!); assert.equal(r.isCourseComplete, false);
    const e = await prisma.enrollment.findFirst({ where: { userId: uid, courseId: khoa } }); assert.equal(Number(e!.progressPercent), 0);
    assert.equal((await ghiDanh())?.progressPercent, 0);
  });
  const dong = (courseId = khoa) => prisma.enrollment.findFirstOrThrow({ where: { userId: uid, courseId } });
  it('XONG KHOÁ: một bài thật ⇒ 50 %, đủ hai bài thật ⇒ 100 % + COMPLETED, không cần bài Bộ công cụ', async () => {
    await xong(bai.a!); assert.equal((await ghiDanh())?.progressPercent, 50);
    await prisma.lessonProgress.deleteMany({ where: { lessonId: bai.bo! } });
    const r = await xong(bai.b!); assert.equal(r.isCourseComplete, true); certXong = r.certificateNumber;
    const e = await dong(); assert.equal(Number(e.progressPercent), 100); assert.equal(e.status, 'COMPLETED');
  });
  it('CHỨNG NHẬN: khoá không có quiz thì xong bài là được cấp, bài Bộ công cụ chưa tích không chặn; số bài trên tờ không tính nó', async () => {
    assert.ok(certXong, 'đủ bài mà không cấp tờ');
    assert.equal((await prisma.certificate.findFirstOrThrow({ where: { userId: uid, courseId: khoa } })).soBai, 2);
  });
  it('học xong KHÔNG mất quyền: khoá cần mã, tích hết bài ⇒ vẫn mở lại được bài, vẫn nằm trong Khoá của tôi; ghi danh bị thu thì khoá', async () => {
    const { quyenXemBai } = await import('../services/course/quyenNoiDung.js');
    const c = await prisma.course.create({ data: { slug: `${tag}-ma`, title: `${tag}-ma`, status: 'PUBLISHED', isPublished: true, accessType: 'CODE', isFree: false, price: 100000,
      sections: { create: [{ title: 'Chương 1', sortOrder: 0, lessons: { create: [1, 2, 3].map((i) => ({ title: `m${i}`, slug: `${tag}-m${i}`, sortOrder: i, isPublished: true, lessonType: 'VIDEO' })) } }] }, enrollments: { create: { userId: uid, source: 'CODE' } } } as any, include: { sections: { include: { lessons: true } } } });
    try {
      const ds: number[] = (c as any).sections[0].lessons.map((x: any) => x.id); const cuoi = { id: ds[2]!, courseId: c.id, isPublished: true };
      for (const id of ds) assert.equal((await goi(`/api/v1/courses/${c.id}/progress`, { lessonId: id, isCompleted: true })).status, 200);
      assert.equal((await dong(c.id)).status, 'COMPLETED');
      assert.equal((await quyenXemBai(uid, cuoi)).day, true, 'học xong thì vẫn mở lại được bài');
      assert.equal((await goi(`/api/v1/courses/${c.id}/progress`, { lessonId: ds[2], isCompleted: false })).status, 200, 'bỏ tích được');
      assert.equal((await dong(c.id)).status, 'ACTIVE'); await prisma.enrollment.updateMany({ where: { courseId: c.id }, data: { status: 'COMPLETED' } });
      const cua = (await goi('/api/v1/courses/my')).body.data.find((x: any) => x.courseId === c.id); assert.ok(cua, 'khoá đã xong biến mất khỏi Khoá của tôi');
      await prisma.enrollment.updateMany({ where: { courseId: c.id }, data: { status: 'REVOKED' } }); assert.equal((await quyenXemBai(uid, cuoi)).day, false);
    } finally { await prisma.certificate.deleteMany({ where: { courseId: c.id } }); await prisma.course.delete({ where: { id: c.id } }); }
  });
  it('khoá có quiz: xong hết bài ⇒ vẫn 100 % + COMPLETED, nhưng CHƯA cấp tờ tới khi quiz đạt; bài nháp, bài khoá khác không ảnh hưởng', async () => {
    const quizData = { questions: Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, question: `Câu ${i}`, options: ['a', 'b'], correctIndex: 1, points: 1 })) };
    const c = await prisma.course.create({ data: { slug: `${tag}-quiz`, title: `${tag}-quiz`, status: 'PUBLISHED', isPublished: true, accessType: 'FREE', isFree: true,
      sections: { create: [{ title: 'Chương 1', sortOrder: 0, lessons: { create: [
        { title: 'bai', slug: `${tag}-q-bai`, sortOrder: 0, isPublished: true, lessonType: 'VIDEO' }, { title: 'bo', slug: `bo-cong-cu-${tag}-q`, sortOrder: 1, isPublished: true, lessonType: 'TOOLKIT' },
        { title: 'quiz', slug: `${tag}-q-quiz`, sortOrder: 2, isPublished: true, lessonType: 'QUIZ', details: { create: { quizData } } }, { title: 'nhap', slug: `${tag}-q-nhap`, sortOrder: 3, isPublished: false, lessonType: 'VIDEO' },
      ] } }] }, enrollments: { create: { userId: uid } } } as any, include: { sections: { include: { lessons: true } } } });
    try {
      const l = Object.fromEntries((c as any).sections[0].lessons.map((x: any) => [x.title, x.id])) as Record<string, number>;
      const tich = async (id: number) => (await goi(`/api/v1/courses/${c.id}/progress`, { lessonId: id, isCompleted: true })).body.data;
      assert.equal((await tich(l.bai!)).isCourseComplete, false);
      assert.equal((await goi(`/api/v1/courses/${c.id}/progress`, { lessonId: bai.a, isCompleted: true })).status, 404, 'bài của khoá khác'); assert.equal(Number((await dong(c.id)).progressPercent), 50);
      const r = await tich(l.quiz!); assert.equal(r.isCourseComplete, true); assert.equal(r.certificateNumber, undefined, 'quiz chưa đạt thì chưa có tờ');
      const e = await dong(c.id); assert.equal(Number(e.progressPercent), 100); assert.equal(e.status, 'COMPLETED');
      const n = await goi(`/api/v1/courses/lessons/${l.quiz}/quiz/submit`, { answers: Object.fromEntries(quizData.questions.map((q) => [q.id, [1]])) });
      assert.match(n.body.data.certificateNumber, /^CT-/, JSON.stringify(n.body));
    } finally { await prisma.certificate.deleteMany({ where: { courseId: c.id } }); await prisma.course.delete({ where: { id: c.id } }); }
  });
  it('khoá chưa có video của mình ⇒ bộ seed GỠ video chung cũ, chạy lần hai không ghi gì', async () => {
    // @ts-expect-error tệp .mjs của bộ seed, không có kiểu
    const { ganVideoBoCongCu, slugBai } = await import('../../scripts/lib/bo-cong-cu.mjs');
    const cu = 'https://media.cuongthai.com/videos/bai-giang/bo-cong-cu/00-bo-cong-cu/00-01-cong-cu-hay-terminal-2dc3ecac.mp4'; const slug = slugBai('ddos-protection');
    const chuong = await prisma.courseSection.findFirstOrThrow({ where: { courseId: khoa } });
    const l = await prisma.lesson.create({ data: { sectionId: chuong.id, title: 'bo2', slug, sortOrder: 9, lessonType: 'TOOLKIT', isPublished: true, videoUrl: cu, details: { create: { videoUrl: cu, videoUrlVi: cu, videoPlatform: 'DIRECT', defaultVideoTrack: 'VI' } } } as any });
    assert.equal(await ganVideoBoCongCu(prisma, khoa, 'ddos-protection'), true); assert.equal(await ganVideoBoCongCu(prisma, khoa, 'ddos-protection'), false);
    const s = await prisma.lesson.findUniqueOrThrow({ where: { id: l.id }, include: { details: true } }); assert.equal(s.videoUrl, null); assert.equal(s.details!.videoUrl, null); assert.equal(s.details!.videoUrlVi, null);
    await prisma.lesson.delete({ where: { id: l.id } });
  });
  it('GET /bo-cong-cu và /khoa/:slug; khoá không cần cài ⇒ 404', async () => {
    const t = await goi('/api/v1/bo-cong-cu'); assert.equal(t.status, 200); assert.ok(t.body.data.congCu.length > 50);
    const k = await goi('/api/v1/bo-cong-cu/khoa/mongodb'); assert.equal(k.status, 200); assert.ok(k.body.data.congCu.some((c: any) => c.id === 'compass'));
    assert.equal((await goi('/api/v1/bo-cong-cu/khoa/interview-prep')).status, 404); assert.equal((await goi('/api/v1/bo-cong-cu/khoa/..%2F..%2Fpackage')).status, 404);
  });
});
