/**
 * Phòng thi mới (22/12/2026) — HTTP + Postgres thật, chạy trên CSDL tạm. Không có CSDL ⇒ tự bỏ qua.
 *   WORK_DB_TEST=1 DATABASE_URL=… npx tsx --test src/routes/exam.phongThi.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';

import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { closeRedis } from '../config/redis.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { datKhoDeAnh, LOI_DAN_ANH } from '../services/exam/deAnh.js';

async function coCsdl(): Promise<boolean> {
  if (!process.env.DATABASE_URL || process.env.WORK_DB_TEST !== '1') return false;
  try {
    await Promise.race([prisma.$queryRaw`SELECT "de_chup" FROM "exam_attempts" LIMIT 1`, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]);
    return true;
  } catch { return false; }
}
const RUN = await coCsdl();
const tag = `pt${Date.now().toString(36)}`;
const MA = `ZZ${String(Date.now()).slice(-3)}c`;
type U = { id: number; token: string };

describe('phòng thi mới', { skip: RUN ? false : 'cần CSDL tạm' }, () => {
  let base = ''; let server: ReturnType<express.Express['listen']>;
  let u: U; let khac: U; let ba: U; let admin: U; let courseId = 0; let webId = 0;
  const de: Record<string, number> = {};

  const mk = async (ten: string, quyen?: string): Promise<U> => {
    const x = await prisma.user.create({ data: { username: `${tag}${ten}`, email: `${tag}${ten}@e2e.invalid` } });
    if (quyen) {
      const role = await prisma.role.upsert({ where: { name: quyen }, create: { name: quyen }, update: {} });
      await prisma.userRole.create({ data: { userId: x.id, roleId: role.id } });
    }
    return { id: x.id, token: jwt.sign({ userId: x.id, username: x.username, email: x.email, roles: quyen ? [quyen] : [], roleVersion: Number(x.roleVersion ?? 0) }, config.jwtSecret) };
  };
  const goi = async (ai: U | null, duong: string, method = 'GET', body?: unknown) => {
    const r = await fetch(`${base}/api/v1/exams${duong}`, { method, headers: { ...(ai ? { Authorization: `Bearer ${ai.token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})) as { data?: any; message?: string };
    return { status: r.status, data: j.data, message: j.message };
  };
  const taoAnh = async (code: string, n: number) => {
    const e = await prisma.exam.create({ data: { courseId, kind: 'PE', peType: 'WRITE', code, title: `${MA} — ${code} (original paper)|||${MA} — ${code} (đề gốc)`, isPublished: true, source: 'REAL', passMark: 4, durationMinutes: 60, instructions: 'AI chấm' } });
    await prisma.examQuestion.createMany({ data: Array.from({ length: n }, (_, i) => ({ examId: e.id, kind: 'WRITE', sortOrder: i, points: 10 / n, prompt: `<p>Trang ${i + 1}/${n}</p>`, imageUrl: `https://example.invalid/${code}/${i + 1}.webp` })) });
    return e.id;
  };

  before(async () => {
    const { default: mock } = await import('./exam.moPhong.routes.js');
    const { default: exam } = await import('./exam.routes.js');
    const app = express(); app.use(express.json());
    app.use('/api/v1/exams/mock', mock); app.use('/api/v1/exams', exam); app.use(errorHandler);
    server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    u = await mk('u'); khac = await mk('o'); ba = await mk('b'); admin = await mk('ad', 'ROLE_ADMIN');
    courseId = (await prisma.course.create({ data: { title: 'React Test', slug: `${tag}-fpt`, courseCode: MA, academyType: 'FPT' } })).id;
    webId = (await prisma.course.create({ data: { title: 'Docker thử|||Docker thử', slug: `${tag}-web`, academyType: 'GENERAL' } })).id;
    datKhoDeAnh({
      [`${MA}|SU26-FE`]: { pa: '4445444444', chon: '1121111111', dap: ['C', 'D', 'AC', 'E', 'A', 'B', 'B', 'B', 'B', 'B'], che: { 3: [[0.04, 0.9, 0.12, 0.04]] }, chuPa: { 4: ['x < 1', 'Hai', 'Ba', 'Bốn'] } },
      [`${MA}|SP26-FE-RE`]: { pa: '000', chon: '000', dap: ['', '', ''] },
      [`${MA}|SU26-FE-RE`]: { pa: '4444444444', chon: '1112111111', dap: ['', 'A', ...Array(8).fill('')] },
      [`${MA}|SU26-FE-B5`]: { pa: '4444444444', chon: '1111111111', dap: ['A', 'A', 'B', 'B', 'A', ...Array(5).fill('')] },
    });
    de.coDap = await taoAnh('SU26-FE', 10); de.khongDap = await taoAnh('SU26-FE-RE', 10); de.motPhan = await taoAnh('SU26-FE-B5', 10);
    de.viet = await taoAnh('SU26-FE-W', 1); de.pe = await taoAnh('SU26-PE-NO1', 3);
    de.nhieu = await taoAnh('SP26-FE-RE', 3);
    const fe = await prisma.exam.create({ data: { courseId, kind: 'FE', code: 'FE1-SP26', title: `${MA} — Final Exam Đề 1 (SP26)|||${MA} — Đề thi cuối kỳ số 1 (SP26)`, isPublished: true, passMark: 4 } });
    de.chu = fe.id;
    await prisma.examQuestion.createMany({ data: Array.from({ length: 10 }, (_, i) => ({ examId: fe.id, kind: 'MCQ', sortOrder: i, prompt: `câu ${i}`, options: [{ text: 'a' }, { text: 'b' }], correctIndexes: [0], explanation: 'vì' })) });
    const web = await prisma.exam.create({ data: { courseId: webId, kind: 'FE', code: 'FE', title: 'Final|||Cuối khoá', isPublished: true } });
    de.web = web.id;
    await prisma.examQuestion.createMany({ data: Array.from({ length: 5 }, (_, i) => ({ examId: web.id, kind: 'MCQ', sortOrder: i, prompt: `w ${i}`, options: [{ text: 'a' }, { text: 'b' }], correctIndexes: [1] })) });
  });
  after(async () => {
    datKhoDeAnh(null);
    const ids = [u.id, khac.id, ba.id, admin.id];
    await prisma.examAttempt.deleteMany({ where: { userId: { in: ids } } });
    await prisma.course.deleteMany({ where: { id: { in: [courseId, webId] } } });
    await prisma.appSetting.deleteMany({ where: { key: 'exam_an' } });
    await prisma.userRole.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    server?.close(); await prisma.$disconnect(); await closeRedis().catch(() => {});
  });

  it('EX-01: đề ảnh cuối kỳ là FE trắc nghiệm ở mọi API; phần Viết và PE giữ nguyên', async () => {
    const ds = (await goi(null, '/')).data.filter((e: any) => e.courseId === courseId);
    const kieu = (id: number) => { const e = ds.find((x: any) => x.id === id); return `${e.kind}/${e.peType}/${e.loai}`; };
    assert.equal(kieu(de.coDap), 'FE/null/FE');
    assert.equal(kieu(de.viet), 'PE/WRITE/FE');
    assert.equal(kieu(de.nhieu), 'PE/WRITE/FE', 'mỗi trang nhiều câu: gõ bài, không có hàng nút A–D');
    await prisma.exam.update({ where: { id: de.nhieu }, data: { kind: 'FE', peType: null } }); // sau khi chạy script sửa loại
    const sau = (await goi(null, '/')).data.find((e: any) => e.id === de.nhieu); assert.equal(`${sau.kind}/${sau.peType}/${sau.loai}`, 'PE/WRITE/FE');
    const lv = await goi(ba, `/${de.nhieu}/attempts`, 'POST', {}); assert.equal((await goi(ba, `/attempts/${lv.data.attemptId}/phong`)).data.kieu, 'VIET');
    assert.equal(kieu(de.pe), 'PE/WRITE/PE');
    assert.ok(ds.every((e: any) => e.passMark === 5), 'EX-07');
    const ov = (await goi(u, `/mock/${MA}/overview`)).data;
    assert.deepEqual(ov.dePe.map((e: any) => e.id).sort(), [de.viet, de.pe, de.nhieu].sort());
    assert.ok(ov.deFe.some((e: any) => e.id === de.coDap));
    assert.equal((await goi(u, `/mock/${MA}/pe`, 'POST', { examId: de.coDap })).status, 400);
  });

  it('EX-02: chọn A tới D, nộp có điểm ngay, không lộ đáp án trước khi nộp', async () => {
    const t = await goi(u, `/${de.coDap}/take`);
    assert.equal(t.data.kind, 'FE');
    assert.equal(t.data.chiLuyen, false);
    assert.deepEqual(t.data.questions.map((q: any) => q.options.length), [4, 4, 4, 5, 4, 4, 4, 4, 4, 4]);
    assert.deepEqual([t.data.questions[2].selectCount, t.data.questions[2].multiSelect, t.data.questions[0].multiSelect], [2, true, false]);
    assert.ok(t.data.questions.every((q: any) => q.kind === 'MCQ' && q.chiAnh && q.correctIndexes === undefined));
    assert.equal(t.data.instructions, null, 'không còn dặn gõ chữ cho AI chấm');
    const s = await goi(u, `/${de.coDap}/attempts`, 'POST', {});
    assert.ok(s.data.expiresAt);
    const q = t.data.questions;
    assert.equal((await goi(u, `/attempts/${s.data.attemptId}/progress`, 'PUT', { answers: { [q[0].id]: [2], [q[3].id]: [4] }, flags: [q[1].id], idx: 1 })).status, 200);
    const tiep = await goi(u, `/${de.coDap}/attempts`, 'POST', {});
    assert.deepEqual(tiep.data.saved.answers, { [q[0].id]: [2], [q[3].id]: [4] });
    const giua = await goi(u, `/attempts/${s.data.attemptId}`);
    assert.ok(giua.data.questions.every((x: any) => x.correctIndexes.length === 0));
    const n = await goi(u, `/attempts/${s.data.attemptId}/submit-fe`, 'POST', { answers: { [q[0].id]: [2], [q[1].id]: [3], [q[2].id]: [0, 2], [q[3].id]: [4], [q[4].id]: [0], [q[5].id]: [0] } });
    assert.equal(n.status, 200, n.message);
    assert.equal(n.data.attempt.score, 5);
    assert.equal(n.data.attempt.passed, true, '5,0 là đạt');
    assert.equal(n.data.exam.passMark, 5);
    assert.deepEqual(n.data.questions[2].correctIndexes, [0, 2]);
  });

  it('ảnh in sẵn đáp án: trước khi nộp chỉ có đường ảnh đã xoá đáp án, nộp rồi mới thấy ảnh gốc', async () => {
    const goc = /example\.invalid/; const sach = /\/api\/v1\/exams\/anh\/\d+-[0-9a-f]{24}\.webp$/;
    const het = (ds: any[], re: RegExp) => ds.length === 10 && ds.every((q) => re.test(q.imageUrl));
    const t = (await goi(ba, `/${de.coDap}/take`)).data;
    assert.ok(het(t.questions, sach), 'cả đề, kể cả trang không in đáp án: đường ảnh gốc đánh số liền nhau');
    assert.deepEqual([t.thamKhao, t.soDapAn], [true, 10]);
    assert.deepEqual(t.questions[4].options.map((o: any) => o.text), ['x &lt; 1', 'Hai', 'Ba', 'Bốn'], 'trang in đậm đáp án: phương án in bằng chữ');
    assert.equal(t.questions[3].options[0].text, 'A');
    const s = await goi(ba, `/${de.coDap}/attempts`, 'POST', {});
    assert.ok(het((await goi(ba, `/attempts/${s.data.attemptId}/phong`)).data.cau, sach));
    assert.ok(het((await goi(ba, `/attempts/${s.data.attemptId}`)).data.questions, sach), 'mở trang kết quả khi chưa nộp');
    const n = await goi(ba, `/attempts/${s.data.attemptId}/submit-fe`, 'POST', { answers: { [t.questions[0].id]: [2] } });
    assert.ok(het(n.data.questions, goc)); assert.equal(n.data.exam.thamKhao, true);
    // Luyện từng câu: câu đã kiểm mới trả ảnh gốc.
    const l = await goi(ba, `/mock/${MA}/fe`, 'POST', { deId: de.coDap, cheDo: 'luyen' });
    const p = (await goi(ba, `/attempts/${l.data.attemptId}/phong`)).data;
    assert.ok(het(p.cau, sach)); assert.equal(p.de.thamKhao, true);
    assert.deepEqual([p.de.ngan, p.de.ky], [MA, 'SU26'], 'tên gọn cho thanh trên ở điện thoại');
    await goi(ba, `/attempts/${l.data.attemptId}/phong/kiem`, 'POST', { cauId: p.cau[0].id, chon: [0] });
    assert.deepEqual((await goi(ba, `/attempts/${l.data.attemptId}/phong`)).data.cau.map((q: any) => goc.test(q.imageUrl)), [true, ...Array(9).fill(false)]);
    assert.ok(het((await goi(ba, `/attempts/${l.data.attemptId}`)).data.questions, sach));
    assert.equal((await goi(null, `/anh/${t.questions[0].id}-${'0'.repeat(24)}.webp`)).status, 404, 'sai chữ ký');
    assert.ok(het((await goi(ba, `/${de.motPhan}/take`)).data.questions, goc), 'đề không in đáp án thì dùng thẳng ảnh gốc');
    assert.deepEqual([(await goi(ba, `/${de.motPhan}/take`)).data.soDapAn, (await goi(ba, `/${de.chu}/take`)).data.thamKhao], [5, false]);
  });

  it('đề chưa có đáp án: chỉ luyện, không đồng hồ, nộp không ra 0 điểm', async () => {
    const t = await goi(u, `/${de.khongDap}/take`);
    assert.deepEqual([t.data.coDapAn, t.data.chiLuyen], ['KHONG', true]);
    assert.equal(t.data.questions[3].selectCount, 2);
    const s = await goi(u, `/${de.khongDap}/attempts`, 'POST', {});
    assert.equal(s.data.expiresAt, null);
    const n = await goi(u, `/attempts/${s.data.attemptId}/submit-fe`, 'POST', { answers: { [t.data.questions[0].id]: [1] } });
    assert.deepEqual([n.data.attempt.score, n.data.attempt.passed, n.data.attempt.status], [null, null, 'SUBMITTED']);
    assert.deepEqual(n.data.questions[0].myAnswer, [1]);
    // Đề có một phần đáp án: chỉ tính câu có đáp án.
    const t2 = await goi(u, `/${de.motPhan}/take`);
    const s2 = await goi(u, `/${de.motPhan}/attempts`, 'POST', {});
    const n2 = await goi(u, `/attempts/${s2.data.attemptId}/submit-fe`, 'POST', { answers: { [t2.data.questions[0].id]: [0], [t2.data.questions[1].id]: [1], [t2.data.questions[5].id]: [1] } });
    assert.equal(n2.data.attempt.score, 2);
    assert.deepEqual([n2.data.attempt.feedback.total, n2.data.attempt.feedback.chuaCoDapAn], [5, 5]);
  });

  it('luyện từng câu trên đề ảnh', async () => {
    const s = await goi(u, `/mock/${MA}/fe`, 'POST', { deId: de.motPhan, cheDo: 'luyen' });
    assert.equal(s.status, 200, s.message);
    const g = await goi(u, `/mock/attempts/${s.data.attemptId}/fe`);
    assert.equal(g.data.questions.length, 10);
    assert.equal(g.data.questions[0].prompt, LOI_DAN_ANH);
    const k = await goi(u, `/mock/attempts/${s.data.attemptId}/fe/check`, 'POST', { questionId: g.data.questions[0].id, selected: [0] });
    assert.equal(k.data.correct, true);
    const k2 = await goi(u, `/mock/attempts/${s.data.attemptId}/fe/check`, 'POST', { questionId: g.data.questions[7].id, selected: [0] });
    assert.deepEqual([k2.data.correct, k2.data.coDapAn], [null, false]);
  });

  it('lượt mở từ bản cũ (gõ bài viết) vẫn nộp và xem lại được', async () => {
    const a = await prisma.examAttempt.create({ data: { userId: u.id, examId: de.coDap, status: 'GRADED', submittedAt: new Date('2026-12-01'), score: 4.5, maxScore: 10, passed: true, answers: { essays: { 1: 'A' } }, feedback: { perQuestion: [{ questionId: 1, grade: { score: 1 } }] }, gradingMode: 'AI' } });
    const x = await goi(u, `/attempts/${a.id}`);
    assert.deepEqual([x.data.exam.kind, x.data.exam.peType, x.data.questions[0].kind], ['PE', 'WRITE', 'WRITE']);
    assert.deepEqual([x.data.attempt.passed, x.data.exam.passMark], [true, 4], 'lượt cũ đạt ở mức 4 giữ nguyên');
    const moi = await prisma.examAttempt.create({ data: { userId: khac.id, examId: de.coDap, status: 'IN_PROGRESS', answers: {} } });
    const fd = new FormData(); fd.append('essays', '{}');
    const r = await fetch(`${base}/api/v1/exams/attempts/${moi.id}/submit-write`, { method: 'POST', headers: { Authorization: `Bearer ${khac.token}` }, body: fd });
    assert.equal(r.status, 200);
  });

  it('EX-17: mã môn không phân biệt hoa thường; khoá web mở bằng slug; EX-08: đề không có câu không vào thi được', async () => {
    assert.equal((await goi(null, `/mock/${MA.toUpperCase()}/overview`)).data.courseCode, MA);
    assert.equal((await goi(null, `/mock/${tag}-web/overview`)).data.nganHang.deThat, 5);
    const rong = await prisma.exam.create({ data: { courseId, kind: 'FE', code: 'FE9', title: 'rỗng', isPublished: true } });
    assert.equal((await goi(u, `/${rong.id}/attempts`, 'POST', {})).status, 400);
    await prisma.exam.delete({ where: { id: rong.id } });
  });

  it('EX-11: một lịch sử, mới nhất trước, có tên đề trộn và lý do không có điểm', async () => {
    const t = await goi(u, `/mock/${MA}/fe`, 'POST', { soCau: 5, phut: 10, cheDo: 'thi', nguon: 'real' });
    assert.equal(t.status, 200, t.message);
    const ls = (await goi(u, '/attempts/lich-su')).data;
    const luc = ls.map((x: any) => Date.parse(x.luc));
    assert.deepEqual(luc, [...luc].sort((a, b) => b - a));
    const tron = ls.find((x: any) => x.id === t.data.attemptId);
    assert.deepEqual([tron.nhan, tron.lyDo, tron.ma, tron.soCau], ['Mixed paper, 5 questions|||Đề trộn 5 câu', 'DANG_LAM', MA, 5]);
    assert.ok(!JSON.stringify(ls).includes('__MOCK'));
    assert.equal(ls.find((x: any) => x.examId === de.khongDap).lyDo, 'CHUA_DAP_AN');
    assert.equal((await goi(khac, '/attempts/lich-su')).data.length, 1);
  });

  it('EX-12: danh sách môn gọn, danh sách đề theo môn có điểm và lượt dở của mình', async () => {
    const m = (await goi(null, '/subjects')).data.find((x: any) => x.ma === MA);
    assert.deepEqual([m.fe, m.pe, m.pt, m.web], [6, 1, 0, false]);
    assert.ok(m.kys.includes('SP26'));
    const w = (await goi(null, '/subjects')).data.find((x: any) => x.ma === `${tag}-web`);
    assert.equal(w.web, true);
    const p = (await goi(u, `/subjects/${MA.toLowerCase()}/papers`)).data;
    const co = p.de.find((d: any) => d.id === de.coDap);
    assert.deepEqual([co.dang, co.coDapAn, co.my.diem, co.my.dat, co.ky], ['ANH', 'DU', 5, true, 'SU26']);
    assert.equal(p.de.find((d: any) => d.id === de.khongDap).coDapAn, 'KHONG');
    assert.equal(p.de.find((d: any) => d.id === de.chu).dang, 'CHU');
    assert.equal(p.de[0].ky, 'SU26', 'kỳ mới trước');
    assert.equal(p.dangDo.length >= 1, true);
    assert.equal((await goi(null, `/subjects/${MA}/papers`)).data.de[0].my, null);
    const toi = (await goi(u, '/subjects/mine')).data;
    assert.equal(toi.diem[MA], 5);
    assert.equal((await goi(null, '/subjects/KHONGCO1/papers')).status, 404);
  });

  it('ngày thi: đặt, đọc lại, bỏ; ngày sai bị từ chối', async () => {
    assert.deepEqual((await goi(u, '/ngay-thi', 'PUT', { ma: MA.toUpperCase(), ngay: '2027-01-10', loai: 'PE' })).data, { [MA]: { ngay: '2027-01-10', loai: 'PE' } });
    assert.deepEqual((await goi(u, '/subjects/mine')).data.ngayThi[MA].ngay, '2027-01-10');
    assert.equal((await goi(u, '/ngay-thi', 'PUT', { ma: MA, ngay: '10/01/2027' })).status, 400);
    assert.deepEqual((await goi(u, '/ngay-thi', 'PUT', { ma: MA, ngay: null })).data, {});
  });

  it('một phòng thi: cùng một hình dạng cho đề thật, đề trộn, luyện; xem đáp án chỉ khi luyện; đưa câu sai vào sổ tay', async () => {
    const s = await goi(khac, `/${de.chu}/attempts`, 'POST', { daoThuTu: true });
    const p = (await goi(khac, `/attempts/${s.data.attemptId}/phong`)).data;
    assert.deepEqual([p.kieu, p.luot.cheDo, p.cau.length, p.de.diemDat, p.duongThoat, p.luot.daoCau], ['FE', 'thi', 10, 5, `/exam/${MA}`, true]);
    assert.ok(!JSON.stringify(p).includes('correctIndexes'));
    assert.equal((await goi(khac, `/attempts/${s.data.attemptId}/phong/kiem`, 'POST', { cauId: p.cau[0].id, chon: [0] })).status, 403);
    assert.equal((await goi(u, `/attempts/${s.data.attemptId}/phong`)).status, 404);
    const chon = Object.fromEntries(p.cau.slice(0, 7).map((q: any, i: number) => [q.id, [i < 6 ? 0 : 1]]));
    const n = await goi(khac, `/attempts/${s.data.attemptId}/phong/nop`, 'POST', { traLoi: chon });
    assert.equal(n.data.duong, `/exam/attempt/${s.data.attemptId}`);
    const xem = await goi(khac, `/attempts/${s.data.attemptId}`);
    assert.equal(xem.data.attempt.score, 6);
    assert.deepEqual((await goi(khac, `/attempts/${s.data.attemptId}/luu-cau-sai`, 'POST')).data.them, 4);
    assert.equal((await goi(khac, `/attempts/${s.data.attemptId}/luu-cau-sai`, 'POST')).data.them, 0);
    assert.equal((await goi(khac, `/attempts/${s.data.attemptId}/phong/nop`, 'POST', { traLoi: chon })).status, 409);

    const l = await goi(khac, `/mock/${MA}/fe`, 'POST', { deId: de.chu, cheDo: 'luyen' });
    const pl = (await goi(khac, `/attempts/${l.data.attemptId}/phong`)).data;
    assert.deepEqual([pl.luot.cheDo, pl.luot.hetHan, pl.de.ten], ['luyen', null, 'Final exam, paper 1|||Cuối kỳ, đề số 1']);
    const k = (await goi(khac, `/attempts/${l.data.attemptId}/phong/kiem`, 'POST', { cauId: pl.cau[0].id, chon: [1] })).data;
    assert.deepEqual([k.dung, k.dapAn, k.giaiThich], [false, [0], 'vì']);

    const ai = await goi(khac, `/${de.chu}/attempts`, 'POST', { aiAssisted: true });
    const pa = (await goi(khac, `/attempts/${ai.data.attemptId}/phong`)).data;
    assert.equal(pa.luot.cheDo, 'cuongmini');
    assert.equal((await goi(khac, `/attempts/${ai.data.attemptId}/phong/kiem`, 'POST', { cauId: pa.cau[0].id, chon: [0] })).data.dung, true);
    // Đề trộn học cùng CuongMini: hỏi được đáp án từng câu, không đồng hồ.
    const tr = await goi(khac, `/mock/${MA}/fe`, 'POST', { soCau: 5, cheDo: 'cuongmini', nguon: 'real' });
    const pt = (await goi(khac, `/attempts/${tr.data.attemptId}/phong`)).data;
    assert.deepEqual([pt.luot.cheDo, pt.luot.hetHan, pt.cau.length], ['cuongmini', null, 5]);
    assert.deepEqual((await goi(khac, `/attempts/${tr.data.attemptId}/ai/reveal`, 'POST', { questionId: pt.cau[0].id })).data.correctIndexes, [0]);
    const web = await goi(khac, `/${de.web}/attempts`, 'POST', {});
    assert.equal((await goi(khac, `/attempts/${web.data.attemptId}/phong`)).data.duongThoat, `/exam/${tag}-web`);
  });

  it('hết giờ mà chưa nộp: máy chủ thu bài đã tự lưu và chấm; chưa chọn gì thì chỉ ghi hết giờ', async () => {
    const s = await goi(khac, `/${de.chu}/attempts`, 'POST', {});
    const p = (await goi(khac, `/attempts/${s.data.attemptId}/phong`)).data;
    await goi(khac, `/attempts/${s.data.attemptId}/progress`, 'PUT', { answers: Object.fromEntries(p.cau.map((q: any) => [q.id, [0]])), flags: [], idx: 0 });
    await prisma.examAttempt.update({ where: { id: s.data.attemptId }, data: { expiresAt: new Date(Date.now() - 200_000) } });
    assert.equal((await goi(khac, `/attempts/${s.data.attemptId}/phong`)).data.trangThai, 'GRADED');
    assert.equal((await goi(khac, `/attempts/${s.data.attemptId}`)).data.attempt.score, 10);
    const s2 = await goi(khac, `/${de.chu}/attempts`, 'POST', {});
    await prisma.examAttempt.update({ where: { id: s2.data.attemptId }, data: { expiresAt: new Date(Date.now() - 200_000) } });
    const s3 = await goi(khac, `/${de.chu}/attempts`, 'POST', {});
    assert.notEqual(s3.data.attemptId, s2.data.attemptId);
    const cu = await prisma.examAttempt.findUniqueOrThrow({ where: { id: s2.data.attemptId } });
    assert.deepEqual([cu.status, cu.score], ['EXPIRED', null]);
  });

  it('ẩn nhanh: đề biến khỏi danh sách và không vào thi được; bỏ ẩn thì lại như cũ', async () => {
    assert.equal((await goi(u, '/admin/an', 'PUT', { id: de.chu })).status, 403);
    assert.equal((await goi(admin, '/admin/an', 'PUT', { id: de.chu, an: true })).status, 200);
    assert.ok(!(await goi(null, '/')).data.some((e: any) => e.id === de.chu));
    assert.equal((await goi(u, `/${de.chu}/take`)).status, 404);
    await goi(admin, '/admin/an', 'PUT', { id: de.chu, an: false });
    assert.equal((await goi(u, `/${de.chu}/take`)).status, 200);
  });
});
