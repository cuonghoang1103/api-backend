/** Ghép lại lựa chọn của lượt thi cũ (WEB-47): npx tsx --test src/services/exam/ghepLuotCu.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chupDe, dungAnhChup, ghepLuotCu, vanTay, type CauHienTai, type LichSu } from './ghepLuotCu.js';

const T = Date.parse('2026-09-10T00:00:00Z') / 1000;
const NGAY = 86_400;
const cau = (id: number, prompt: string, key: number[], options = ['a', 'b', 'c', 'd']): CauHienTai => ({ id, kind: 'MCQ', prompt, options: options.map((text) => ({ text })), correctIndexes: key });
const de = [cau(901, 'Câu một', [0]), cau(902, 'Câu hai', [1]), cau(903, 'Câu ba', [2]), cau(904, 'Câu bốn', [3])];
const h = (ds: CauHienTai[]) => ds.map(vanTay).join('');
const per = (chon: number[][], dung: boolean[], maDau = 11) => chon.map((selected, i) => ({ questionId: maDau + i, points: 1, correct: dung[i], selected }));
const ghep = (o: Partial<Parameters<typeof ghepLuotCu>[0]> = {}) => ghepLuotCu({
  cau: de, perQuestion: per([[0], [3], [], [3]], [true, false, false, true]), correctCount: 2, answers: {}, luc: T, lichSu: { h: h(de) }, ...o,
});
const chon = (r: ReturnType<typeof ghepLuotCu>) => r.map((x) => (x.tinhTrang === 'DUNG' ? x.traLoi : '?'));

test('mã câu đổi hết, đề còn nguyên ⇒ ghép đủ theo thứ tự, mã mới nằm trong perQuestion', () => {
  const r = ghep();
  assert.deepEqual(chon(r), [[0], [3], null, [3]]);
  assert.deepEqual(r.map((x) => x.per?.questionId), [901, 902, 903, 904]);
});

test('không có lịch sử đề, sai số câu, sai tổng câu đúng ⇒ không hiện gì, không đoán', () => {
  for (const o of [{ lichSu: null }, { perQuestion: per([[0]], [true]), correctCount: 1 }, { correctCount: 3 }]) assert.deepEqual(chon(ghep(o)), ['?', '?', '?', '?']);
});

test('đúng/sai đã lưu không khớp đáp án hiện tại mà lịch sử không biết ⇒ bỏ cả lượt', () => {
  assert.deepEqual(chon(ghep({ perQuestion: per([[2], [3], [], [3]], [true, false, false, true]) })), ['?', '?', '?', '?']);
});

test('đổi thứ tự phương án SAU lượt thi ⇒ chỉ số đổi theo, qua hai lần đổi vẫn đúng', () => {
  // cũ: đáp án câu 1 ở vị trí 1, sau hai lần đổi thì về vị trí 0.
  const ls: LichSu = { h: h(de), d: [[T + 20 * NGAY, 4, { 0: [2, 3, 0, 1] }], [T + 40 * NGAY, 4, { 0: [1, 2, 3, 0] }]] };
  assert.deepEqual(chon(ghep({ lichSu: ls, perQuestion: per([[1], [3], [], [3]], [true, false, false, true]) })), [[0], [3], null, [3]]);
});

test('câu bị thay hẳn, hoặc đổi thứ tự sát lúc thi ⇒ chỉ câu đó không chắc; câu bỏ trống vẫn là bỏ trống', () => {
  const thay: LichSu = { h: h(de), d: [[T + 9 * NGAY, 4, { 1: 0, 2: 'p' }]] };
  assert.deepEqual(chon(ghep({ lichSu: thay })), [[0], '?', null, [3]]);
  const satGio: LichSu = { h: h(de), d: [[T - NGAY, 4, { 1: [1, 0, 2, 3] }]] };
  assert.deepEqual(chon(ghep({ lichSu: satGio })), [[0], '?', null, [3]]);
  const truocXa: LichSu = { h: h(de), d: [[T - 30 * NGAY, 4, { 1: 0 }]] };
  assert.deepEqual(chon(ghep({ lichSu: truocXa })), [[0], [3], null, [3]]);
});

test('chỗ đó nay là câu khác ⇒ không được nói người thi bỏ trống câu này', () => {
  assert.deepEqual(chon(ghep({ lichSu: { h: h(de), d: [[T + 9 * NGAY, 4, { 2: 0 }]] } })), [[0], [3], '?', [3]]);
});

test('mã câu còn mà nội dung đã thay (lịch sử biết, hoặc chưa kịp dựng lại) ⇒ không gán lựa chọn cũ cho câu mới', () => {
  const p = per([[0], [3], [], [3]], [true, false, false, true], 901);
  const thay = [de[0], cau(902, 'Câu hoàn toàn khác', [1]), de[2], de[3]]; // chọn sai câu cũ, cũng "sai" theo đáp án câu mới ⇒ phép soát đúng/sai không bắt được
  assert.deepEqual(chon(ghep({ cau: thay, perQuestion: p })), [[0], '?', null, [3]]);
  assert.deepEqual(chon(ghep({ cau: thay, perQuestion: p, lichSu: { h: h(thay), d: [[T + 9 * NGAY, 4, { 1: 0 }]] } })), [[0], '?', null, [3]]);
  // Câu chỉ dời chỗ (seed giữ mã theo nội dung), lịch sử chưa dựng lại ⇒ vẫn đọc được.
  assert.deepEqual(chon(ghep({ cau: [de[3], de[0], de[1], de[2]], perQuestion: p })), [[3], [0], [3], null]);
});

test('đề có câu đã ẩn: lượt cũ ghép theo chỗ trong tệp, không lệch sang câu kế', () => {
  const con = [de[0], de[2], de[3]]; const p = per([[0], [3], [2], [3]], [true, false, true, true]);
  assert.deepEqual(chon(ghep({ cau: con, perQuestion: p, correctCount: 3 })), [[0], [2], [3]]);
  assert.deepEqual(chon(ghep({ cau: con, perQuestion: per([[0], [3], [2], [3]], [true, false, true, true], 901), correctCount: 3 })), [[0], [2], [3]]);
  const doi: CauHienTai[] = [de[0], de[0], de[2], de[3]]; // hai câu giống hệt, ẩn một: không biết câu nào
  assert.deepEqual(chon(ghep({ cau: con, perQuestion: per([[0], [1], [2], [3]], [true, false, true, true]), correctCount: 3, lichSu: { h: h(doi) } })), ['?', [2], [3]]);
});

test('lượt hết giờ chưa chấm: bài tự lưu cũng phải qua phép soát', () => {
  const o = { perQuestion: [], correctCount: undefined, answers: { 901: [2], 902: [1] } };
  assert.deepEqual(chon(ghep(o)), [[2], [1], null, null]);
  assert.deepEqual(chon(ghep({ ...o, cau: [de[0], cau(902, 'Câu hoàn toàn khác', [1]), de[2], de[3]] })), [[2], '?', null, null]);
});

test('đề sửa thêm mà lịch sử chưa dựng lại ⇒ vân tay lệch ⇒ câu đó không chắc', () => {
  assert.deepEqual(chon(ghep({ lichSu: { h: h([de[0], cau(1, 'Câu hai bản khác', [1]), de[2], de[3]]) } })), [[0], '?', null, [3]]);
});

test('chỉ sửa đáp án ⇒ vẫn hiện lựa chọn, có cờ', () => {
  const r = ghep({ lichSu: { h: h(de), d: [[T + 9 * NGAY, 4, { 0: 'k' }]] }, perQuestion: per([[1], [3], [], [3]], [true, false, false, true]) });
  assert.deepEqual(chon(r), [[1], [3], null, [3]]);
  assert.equal(r[0].suaDapAn, true);
});

test('mã câu còn nguyên: đọc theo mã, không cần lịch sử; đổi thứ tự do seed mới làm thì không đổi lần nữa', () => {
  const p = per([[0], [3], [], [3]], [true, false, false, true], 901);
  assert.deepEqual(chon(ghep({ perQuestion: p, lichSu: null })), [[0], [3], null, [3]]);
  const ls: LichSu = { h: h(de), d: [[Date.parse('2026-12-22T00:00:00Z') / 1000, 4, { 0: [1, 0, 2, 3] }]] };
  assert.deepEqual(chon(ghep({ perQuestion: p, lichSu: ls })), [[0], [3], null, [3]]);
});

test('ảnh chụp đề: đề không đổi thì dùng bản mới, đổi thì hiện bản lúc thi', () => {
  const day = de.map((q, i) => ({ ...q, sortOrder: i, points: 1, imageUrl: null, explanation: 'cũ', language: null, starterCode: null, sampleSolution: null, expectedOutput: null, rubric: null, speakingPrompts: null, sectionId: null }));
  const chup = JSON.parse(JSON.stringify(chupDe(day)));
  const nay = [{ ...day[0], explanation: 'mới' }, { ...day[1], prompt: 'khác' }, day[2]];
  const r = dungAnhChup(chup, nay)!;
  assert.deepEqual(r.map((x) => [x.banCu, x.conCau]), [[false, true], [true, true], [false, true], [true, false]]);
  assert.equal(r[0].q.explanation, 'mới');
  assert.equal(r[1].q.prompt, 'Câu hai');
  assert.equal(dungAnhChup(null, nay), null);
});

test('vân tay ở máy chủ = vân tay ở script dựng lịch sử', async () => {
  const duong = '../../../scripts/_exam-lich-su.mjs';
  const { vanTayCau } = (await import(duong)) as { vanTayCau: (q: unknown) => string };
  for (const q of de) assert.equal(vanTay(q), vanTayCau({ kind: q.kind, prompt: q.prompt, options: ['a', 'b', 'c', 'd'], key: q.correctIndexes }));
});
