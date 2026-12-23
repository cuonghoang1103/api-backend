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
  let base = '', server: import('node:http').Server, uid = 0, khoa = 0, tk = '';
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

  it('đánh dấu xong riêng bài Bộ công cụ ⇒ vẫn 0 %', async () => {
    const r = await xong(bai.bo!); assert.equal(r.isCourseComplete, false);
    const e = await prisma.enrollment.findFirst({ where: { userId: uid, courseId: khoa } }); assert.equal(Number(e!.progressPercent), 0);
    assert.equal((await ghiDanh())?.progressPercent, 0);
  });
  it('một bài thật ⇒ 50 %, đủ hai bài thật ⇒ 100 % + chứng nhận, không cần bài Bộ công cụ', async () => {
    await xong(bai.a!); assert.equal((await ghiDanh())?.progressPercent, 50);
    await prisma.lessonProgress.deleteMany({ where: { lessonId: bai.bo! } });
    const r = await xong(bai.b!); assert.equal(r.isCourseComplete, true); assert.ok(r.certificateNumber);
    const e = await prisma.enrollment.findFirst({ where: { userId: uid, courseId: khoa } }); assert.equal(Number(e!.progressPercent), 100); assert.equal(e!.status, 'COMPLETED');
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
