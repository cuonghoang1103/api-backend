/** npx tsx --test src/services/exam/traiDapAn.test.ts — phần đọc CSDL, dùng CSDL giả. Luật và câu chữ: scripts/exam-trung.test.mjs. */
import assert from 'node:assert/strict';
import { afterEach, it, mock } from 'node:test';
import { prisma } from '../../config/database.js';
import { quenTraiDapAn, themTraiDapAn } from './traiDapAn.js';

const O = [{ text: 'x|||x1' }, { text: 'y|||y1' }];
const cau = (id: number, examId: number, correctIndexes: number[], prompt = 'Which?|||Cái nào?') => ({ id, examId, prompt, imageUrl: null, options: O, correctIndexes, exam: { kind: 'FE', peType: null, code: `FE-D${examId}`, title: '', source: 'REAL' } });
let luotThi: unknown[] = []; let soLanDoc = 0;
const gia = (kho: unknown[] | Error) => {
  soLanDoc = 0;
  const thay = (doi: object, ten: string, f: (a: any) => unknown) => Object.defineProperty(doi, ten, { value: async (a: unknown) => f(a), configurable: true, writable: true });
  thay(prisma.appSetting, 'findUnique', () => null);
  thay(prisma.examQuestion, 'findMany', (a) => { if (a.where.examId) return []; soLanDoc += 1; if (kho instanceof Error) throw kho; return kho; });
  thay(prisma.examAttempt, 'findMany', () => luotThi);
};
afterEach(() => { quenTraiDapAn(); luotThi = []; mock.restoreAll(); });

it('chỉ câu bị chấm khác nhau mới có lời chú, và kho chỉ đọc một lần', async () => {
  gia([cau(1, 1, [0]), cau(2, 2, [1]), cau(3, 1, [0], 'Other'), cau(4, 2, [0], 'Other')]);
  const ds = [{ ...cau(1, 1, [0]), explanation: 'why|||vì' }, { ...cau(3, 1, [0], 'Other'), explanation: 'o' }];
  const r = await themTraiDapAn(9, 5, ds);
  assert.match(r[0].explanation!, /^why<p>.*Paper 1 marks A \(x\)\. Paper 2 marks B \(y\)\..*\|\|\|vì<p>.*Đề số 1 chọn A \(x1\)\. Đề số 2 chọn B \(y1\)\./);
  assert.equal(r[1].explanation, 'o'); assert.equal(ds[0].explanation, 'why|||vì', 'không sửa bản gốc');
  await themTraiDapAn(9, 5, ds); assert.equal(soLanDoc, 1);
});

it('câu chưa được phép có đáp án thì không có lời chú', async () => {
  gia([cau(1, 1, [0]), cau(2, 2, [1])]);
  assert.equal((await themTraiDapAn(9, 5, [{ ...cau(1, 1, []), explanation: null }]))[0].explanation, null);
});

it('đang thi tính giờ một đề trong nhóm: không nêu đáp án của đề đó', async () => {
  gia([cau(1, 1, [0]), cau(2, 2, [1])]);
  luotThi = [{ id: 7, examId: 2, paper: null }];
  assert.equal((await themTraiDapAn(9, 5, [{ ...cau(1, 1, [0]), explanation: 'e' }]))[0].explanation, 'e');
});

it('CSDL lỗi thì lời giải vẫn trả như cũ', async () => {
  gia(new Error('mất kết nối'));
  assert.equal((await themTraiDapAn(9, 5, [{ ...cau(1, 1, [0]), explanation: 'e' }]))[0].explanation, 'e');
});
