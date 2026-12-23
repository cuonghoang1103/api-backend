import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../../config/database.js';
import { docBinhLuan } from '../examComment.service.js';
import { dangThiCau, type LuotDangLam } from './khoaBinhLuan.js';
import { AN_HAN_MS } from './moPhong.service.js';

const LUC = Date.UTC(2026, 11, 23, 8);
const CAU = { id: 9, examId: 3, prompt: 'Chọn A hay B?' };
const luot = (o: Partial<LuotDangLam> = {}): LuotDangLam => ({ examId: 3, status: 'IN_PROGRESS', aiAssisted: false, expiresAt: new Date(LUC + 60_000), paper: null, ...o });
const khoa = (...ds: LuotDangLam[]) => dangThiCau(ds, CAU, LUC);

test('khoá khi đang thi, còn giờ, đề có câu này', () => {
  assert.equal(khoa(luot()), true);
  assert.equal(khoa(luot({ examId: 50, paper: { cau: [{ id: 1, prompt: 'x' }, { id: 9, prompt: 'y' }] } })), true, 'đề mô phỏng trộn câu');
  assert.equal(khoa(luot({ examId: 50, paper: { cau: [{ id: 777, prompt: CAU.prompt }] } })), true, 'đề được seed lại, câu đổi id');
  assert.equal(khoa(luot({ aiAssisted: true, expiresAt: null }), luot()), true, 'mở thêm lượt CuongMini không gỡ được khoá của lượt thi thật');
});

test('không khoá: chưa từng thi, đã nộp, quá hạn, đề khác, chế độ vốn cho xem đáp án', () => {
  assert.equal(khoa(), false);
  for (const status of ['SUBMITTED', 'GRADED', 'EXPIRED']) assert.equal(khoa(luot({ status })), false, status);
  assert.equal(khoa(luot({ expiresAt: new Date(LUC - AN_HAN_MS) })), false, 'bỏ dở, quá hạn, trạng thái vẫn IN_PROGRESS');
  assert.equal(khoa(luot({ expiresAt: new Date(LUC - AN_HAN_MS + 1) })), true, 'máy chủ còn nhận bài thì còn khoá');
  assert.equal(khoa(luot({ examId: 50 })), false);
  assert.equal(khoa(luot({ examId: 50, paper: { cau: [{ id: 1, prompt: 'x' }] } })), false);
  assert.equal(khoa(luot({ aiAssisted: true, expiresAt: null })), false);
  assert.equal(khoa(luot({ expiresAt: null })), false, 'mô phỏng kiểu luyện không có giờ');
});

test('docBinhLuan: đang thi thì chỉ còn số lượng, không lọt chữ nào của bình luận; người khác đọc như cũ', async (t) => {
  const p = prisma as any; const cu = { examAttempt: p.examAttempt, examQuestion: p.examQuestion, examQuestionComment: p.examQuestionComment };
  const dat = (k: string, v: unknown) => Object.defineProperty(p, k, { value: v, configurable: true, writable: true });
  t.after(() => Object.entries(cu).forEach(([k, v]) => dat(k, v)));
  dat('examAttempt', { findMany: async ({ where: w }: any) => (w.userId === 1 ? [luot({ expiresAt: new Date(Date.now() + 60_000) })].filter((a) => a.expiresAt! > w.expiresAt.gt) : []) });
  dat('examQuestion', { findUnique: async () => CAU });
  dat('examQuestionComment', {
    count: async () => 2,
    findMany: async () => [
      { id: 1, content: 'Đáp án là A', isAi: false, user: { id: 5 }, replies: [] },
      { id: 2, content: '**Hỏi:** x\n\n**CuongMini trả lời:**\nĐáp án là A', isAi: true, user: { id: 99 }, replies: [] },
    ],
  });
  assert.deepEqual(await docBinhLuan(9, 1), { data: [], dangThi: true, soBinhLuan: 2 });
  const khac = await docBinhLuan(9, 2); assert.equal(khac.dangThi, false); assert.equal(khac.data.length, 2);
});
