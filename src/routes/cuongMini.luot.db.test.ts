/**
 * Chọn model CuongMini qua HTTP + Postgres thật, cổng AI giả ở 127.0.0.1 (docs/cuongmini-luot-model.md).
 *   WORK_DB_TEST=1 DATABASE_URL=… npx tsx --test src/routes/cuongMini.luot.db.test.ts        (thêm CM_REDIS_THAT=1 + REDIS_* để đếm bằng Redis thật)
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';
import * as L from '../services/cuongMini/luotModel.js';

const tag = `cml-${randomBytes(3).toString('hex')}`;
describe('CuongMini: chọn model và lượt theo ngày', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  let base = ''; let sv: http.Server; let hong = false; let courseId = 0; let bai = 0; const ids: number[] = []; const tk: Record<string, string> = {};
  const cong = http.createServer((q, r) => {
    q.resume().on('end', () => {
      if (hong) { r.writeHead(500); r.end('{}'); return; }
      const g = (o: unknown) => r.write(`data: ${JSON.stringify(o)}\n\n`); r.writeHead(200, { 'content-type': 'text/event-stream' });
      if (q.url!.endsWith('/messages')) { g({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'xin chào từ bậc trả phí' } }); g({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } }); }
      else { g({ choices: [{ delta: { content: 'xin chào từ bậc miễn phí' }, finish_reason: 'stop' }] }); }
      r.end();
    });
  });
  const goi = async (p: string, ai?: string, body?: unknown, h: Record<string, string> = {}) => {
    const r = await fetch(`${base}${p}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(ai ? { authorization: `Bearer ${tk[ai]}` } : {}), ...h }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const t = await r.text(); const khung = t.split('\n').filter((x) => x.startsWith('data: ')).map((x) => JSON.parse(x.slice(6)));
    return { st: r.status, j: khung.length ? null : JSON.parse(t), xong: khung.find((k) => k.type === 'done'), model: khung.find((k) => k.type === 'model'), khung };
  };
  const con = async (ai: string, m: string) => (await goi('/ai/luot-model', ai)).j.data.model.find((x: any) => x.id === m).con;
  const chat = (ai: string | undefined, model: string, them: object = {}) => goi('/ai/chat', ai, { message: `câu ${Math.random()}`, model, hoiKhiHet: true, choTimWeb: false, ...them });

  before(async () => {
    await new Promise<void>((z) => { cong.listen(0, '127.0.0.1', () => z()); }); const g = `http://127.0.0.1:${(cong.address() as AddressInfo).port}`;
    for (const k of Object.keys(process.env)) if (/LLM|GATEWAY|GWAI|ANTHROPIC|RAMBO|OPENAI|OPENROUTER|GROQ|CUONGMINI|WEB_CHAT/.test(k)) delete process.env[k];
    Object.assign(process.env, { LLM_GATEWAY_BASE_URL: g, LLM_GATEWAY_API_KEY: 'sk-gia', LLM_GATEWAY_API_KEY_GPT: 'sk-gia', GWAI_BASE_URL: g, GWAI_API_KEY: 'sk-gia' });
    if (process.env.CM_REDIS_THAT !== '1') L.datKho(L.khoRam());
    for (const [ten, them] of Object.entries({ thuong: { emailVerified: true }, chuaXt: { emailVerified: false }, pro: { emailVerified: true, isPro: true } })) {
      const u = await prisma.user.create({ data: { username: `${tag}-${ten}`, email: `${tag}-${ten}@e2e.invalid`, password: 'x', ...them } }); ids.push(u.id);
      tk[ten] = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: Number(u.roleVersion) }, config.jwtSecret, { expiresIn: '1h' });
    }
    const c = await prisma.course.create({ data: { title: `Khoá ${tag}`, slug: tag, isPublished: true, status: 'PUBLISHED', accessType: 'FREE', isFree: true } }); courseId = c.id;
    const s = await prisma.courseSection.create({ data: { courseId, title: 'Chương 1' } });
    bai = (await prisma.lesson.create({ data: { sectionId: s.id, title: 'Bài 1', slug: `${tag}-1`, lessonType: 'DOCUMENT', content: '<p>Nội dung</p>', isPublished: true } })).id;
    const { aiService } = await import('../services/ai.service.js'); aiService.getRAGContext = async () => ''; // không tải model nhúng câu trong test
    const app = express(); app.use(express.json()); app.use('/ai', (await import('./ai.routes.js')).default); app.use('/courses', (await import('./course.routes.js')).default); app.use(errorHandler);
    sv = app.listen(0, '127.0.0.1'); await new Promise((z) => sv.once('listening', z)); base = `http://127.0.0.1:${(sv.address() as AddressInfo).port}`;
  });
  after(async () => {
    L.datKho(null); sv?.closeAllConnections(); sv?.close(); cong.closeAllConnections(); cong.close(); await new Promise((z) => setTimeout(z, 200));
    if (courseId) await prisma.course.delete({ where: { id: courseId } }).catch(() => {});
    await prisma.interviewLLMCallLog.deleteMany({ where: { userId: { in: ids } } }).catch(() => {}); await prisma.chatSession.deleteMany({ where: { userId: { in: ids } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: ids } } }).catch(() => {}); await prisma.$disconnect().catch(() => {});
    setTimeout(() => process.exit(), 300).unref(); // Redis không có thì node-redis nối lại mãi, giữ tiến trình sống
  });

  it('khách: 3.11 hỏi được, ba bậc kia trả 401 trước khi mở SSE; app cũ thì tự chạy 3.11', async () => {
    assert.equal((await chat(undefined, 'cuongmini-3.11')).xong.model, 'cuongmini-3.11');
    const r = await chat(undefined, 'cuongmini-max'); assert.equal(r.st, 401); assert.equal(r.j.code, 'MODEL_CAN_DANG_NHAP'); assert.deepEqual(r.j.data.conDung, ['cuongmini-3.11']);
    const cu = await chat(undefined, 'cuongmini-max', { hoiKhiHet: undefined }); assert.equal(cu.st, 200); assert.equal(cu.model.fellBack, true); assert.equal(cu.xong.model, 'cuongmini-3.11');
    assert.equal((await goi('/ai/luot-model')).j.data.khach, true); assert.equal((await goi(`/courses/lessons/${bai}/ai/ask`, undefined, { question: 'x' })).st, 401);
  });

  it('chưa xác thực email: 403; Pro: không giới hạn', async () => {
    assert.equal((await chat('chuaXt', 'cuongmini-pro')).j.code, 'MODEL_CAN_XAC_THUC_EMAIL');
    const p = await chat('pro', 'cuongmini-max'); assert.equal(p.xong.model, 'cuongmini-max'); assert.deepEqual(p.xong.luot, { model: 'cuongmini-max', con: null, gioiHan: null });
  });

  it('tài khoản thường: khung chat và bài học trừ chung một sổ; hết 10 câu Max thì 429, màn hình có đủ dữ liệu', async () => {
    for (let i = 9; i >= 5; i--) { const r = await chat('thuong', 'cuongmini-max'); assert.ok(r.xong, JSON.stringify([r.st, r.khung, r.j])); assert.equal(r.xong.luot.con, i); }
    for (let i = 4; i >= 0; i--) { const r = await goi(`/courses/lessons/${bai}/ai/ask-stream`, 'thuong', { question: `câu ${i}`, model: 'cuongmini-max', hoiKhiHet: true }); assert.ok(r.xong, JSON.stringify([r.st, r.khung, r.j])); assert.equal(r.xong.luot.con, i); assert.equal(r.xong.model, 'cuongmini-max'); }
    for (const r of [await chat('thuong', 'cuongmini-max'), await goi(`/courses/lessons/${bai}/ai/ask-stream`, 'thuong', { question: 'nữa', model: 'cuongmini-max', hoiKhiHet: true }), await goi(`/courses/lessons/${bai}/ai/ask`, 'thuong', { question: 'nữa', model: 'cuongmini-max', hoiKhiHet: true })]) {
      assert.equal(r.st, 429); assert.equal(r.j.code, 'HET_LUOT_MODEL'); assert.equal(r.j.data.gioiHan, 10); assert.ok(r.j.data.conDung.includes('cuongmini-pro')); assert.match(r.j.data.tinhLaiLuc, /T17:00:00\.000Z$/); assert.match(r.j.message, /nâng cấp Pro/);
    }
    assert.doesNotMatch((await goi('/ai/chat', 'thuong', { message: 'x', model: 'cuongmini-max', hoiKhiHet: true }, { 'x-client-platform': 'ios' })).j.message, /nâng cấp/);
    const cu = await goi(`/courses/lessons/${bai}/ai/ask`, 'thuong', { question: 'app cũ', model: 'cuongmini-max' }); assert.equal(cu.st, 200); assert.equal(cu.j.data.model, 'cuongmini-3.11');
  });

  it('25 yêu cầu cùng lúc không vượt 20; cổng hỏng hết thì không trừ', async () => {
    const kq = await Promise.all(Array.from({ length: 25 }, () => L.xinLuot(ids[0], 'cuongmini-pro'))); assert.equal(kq.filter((x) => x.cho).length, 20); kq.forEach((x) => x.cho?.tra()); await new Promise((z) => setTimeout(z, 80));
    hong = true; const r = await chat('thuong', 'cuongmini-pro'); hong = false; assert.ok(!r.xong || r.xong.model !== 'cuongmini-pro'); await new Promise((z) => setTimeout(z, 80)); assert.equal(await con('thuong', 'cuongmini-pro'), 20);
  });
});
