/** Câu nâng cao không tính vào mốc 80% của chứng nhận. Chạy: npx tsx --test src/services/course/cauNangCao.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { gopChuong } from '../chungNhan/dieuKien.js';
import { boCauNangCao, diemXet, laCauNangCao } from './cauNangCao.js';
import { chamBaiNop, vanTayDe } from './nopQuiz.js';

const NC = (s: string) => `Beyond FER202: ${s}|||Nâng cao, ngoài đề FER202: ${s}`;
/** `loi` câu trong môn rồi `nc` câu nâng cao, đáp án đúng là 1, không ghi mã câu. */
const de = (loi: number, nc: number) => ({ questions: [...Array.from({ length: loi }, (_, i) => `Câu ${i}`), ...Array.from({ length: nc }, (_, i) => NC(`${i}`))].map((question) => ({ question, options: ['a', 'b'], correctIndex: 1 })) });
const lam = (n: number, dung: (i: number) => boolean) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`q${i + 1}`, [dung(i) ? 1 : 0]]));
const luot = (d: unknown, answers: Record<string, number[]>) => { const c = chamBaiNop(d, answers); return { deHash: vanTayDe(d), answers: c.answers, correct: c.correct, total: c.total }; };

it('nhận nhãn: đủ hai thứ tiếng, thiếu một, đảo vế, chữ tổ hợp rời', () => {
  for (const s of [NC('x'), 'Beyond FER202: x', 'Nâng cao, ngoài đề FER202: x', 'Nâng cao, ngoài đề: x', 'Nâng cao, ngoài đề PRN212: x|||Beyond PRN212: x', 'x|||Nâng cao, ngoài đề SWE202c: x', '  beyond swe202c : x', NC('x').normalize('NFD')]) assert.equal(laCauNangCao(s), true, s);
  for (const s of ['Beyond compare: x', 'Beyond the syllabus: x', 'Câu này nâng cao, ngoài đề FER202: x', 'What does "Beyond FER202:" mean?', 'Nâng cao: x', 'Beyond FER202 x', '', null, undefined, 5]) assert.equal(laCauNangCao(s), false, String(s));
});

it('không có nhãn ⇒ trả đúng đề cũ và điểm y như công thức cũ', () => {
  const d = de(15, 0); assert.equal(boCauNangCao(d), d);
  const l = [luot(d, lam(15, (i) => i < 9)), luot(d, lam(15, (i) => i < 12))];
  assert.deepEqual(diemXet(d, l), { soCau: 15, tot: 12 / 15 });
  assert.deepEqual(diemXet(d, []), { soCau: 15, tot: 0 });
  assert.deepEqual(diemXet(null, []), { soCau: 0, tot: 0 });
  assert.deepEqual(diemXet({ ...d, x: 1 }, [{ deHash: 'cu', answers: null, correct: 3, total: 4 }]), { soCau: 15, tot: 3 / 4 });
});

it('quiz chương 12 của FER202: đúng cả 11 câu trong môn, sai 4 câu nâng cao ⇒ 100%', () => {
  const d = de(11, 4); const l = luot(d, lam(15, (i) => i < 11)); assert.equal(l.correct, 11); assert.equal(l.total, 15);
  assert.deepEqual(diemXet(d, [l]), { soCau: 11, tot: 1 });
  assert.equal(diemXet(d, [luot(d, lam(15, (i) => i >= 11))]).tot, 0, 'chỉ đúng câu nâng cao thì không được điểm xét');
});

it('mã câu mặc định không trượt khi câu nâng cao đứng đầu', () => {
  const d = { questions: [...de(0, 1).questions, ...de(2, 0).questions] };
  assert.deepEqual(diemXet(d, [luot(d, { q1: [0], q2: [1], q3: [1] })]), { soCau: 2, tot: 1 });
  assert.equal((d.questions[0] as { id?: string }).id, undefined, 'không sửa đề gốc');
});

it('lượt làm trên đề cũ giữ nguyên tỉ lệ đã ghi', () => {
  assert.deepEqual(diemXet(de(11, 4), [{ deHash: 'dede', answers: {}, correct: 13, total: 15 }]), { soCau: 11, tot: 13 / 15 });
});

it('gộp chương: chương toàn câu nâng cao không chặn, chương thường vẫn cần 80%', () => {
  const bai = [{ id: 1, d: de(10, 5), dung: 8 }, { id: 2, d: de(0, 15), dung: 0 }, { id: 3, d: de(10, 0), dung: 7 }];
  const x = bai.map((b) => ({ b, k: diemXet(b.d, [luot(b.d, lam(15, (i) => i < b.dung))]) }));
  const g = gopChuong(x.map(({ b, k }) => ({ lessonId: b.id, chuongId: b.id, tenChuong: `C${b.id}`, soCau: k.soCau })), new Map(x.map(({ b, k }) => [b.id, k.tot])));
  assert.deepEqual(g.chuong.map((c) => [c.id, c.phanTram, c.dat]), [[1, 80, true], [3, 70, false]]); assert.equal(g.trungBinh, 75);
});
