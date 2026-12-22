/**
 * Hướng dẫn ở màn trước khi thi phải khớp đề thật — duyệt MỌI đề trong MUC_LUC, thi đủ và luyện lẻ, Việt và Anh.
 * Chạy: npx tsx --test frontend/src/lib/ielts/huongDanThi.test.ts (ngoài thư mục [code] vì node hiểu [ ] là glob)
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { huongDanThi, type DeCoManTruoc } from '../../app/language/[code]/ielts/thi-may/chuHuongDan';
import { MUC_LUC, taiDe } from '../../app/language/[code]/ielts/thi-may/de/index';
import type { De } from '../../app/language/[code]/ielts/thi-may/de/types';

type Muc = (typeof MUC_LUC)[number];
let cacDe: { m: Muc; de: De }[] = [], coMan: { m: Muc; de: DeCoManTruoc }[] = [];
before(async () => {
  cacDe = await Promise.all(MUC_LUC.map(async (m) => ({ m, de: (await taiDe(m.id)) as De })));
  coMan = cacDe.filter((x): x is { m: Muc; de: DeCoManTruoc } => x.de.kyNang !== 'noi');
});
const phan = (de: DeCoManTruoc) => (de.kyNang === 'viet' ? de.task.map((t) => ({ so: t.so, cau: 0 })) : de.phan.map((p) => ({ so: p.so, cau: p.nhom.reduce((n, g) => n + g.den - g.tu + 1, 0) })));

test('mục lục nói đúng số phút, số câu của từng đề', () => {
  assert.ok(cacDe.length > 40);
  for (const { m, de } of cacDe) {
    assert.equal(de.kyNang, m.kyNang, m.id); assert.equal(de.phut, m.phut, `${m.id}: phút`);
    const cau = de.kyNang === 'noi' ? 3 : de.kyNang === 'viet' ? de.task.length : phan(de).reduce((n, p) => n + p.cau, 0);
    assert.equal(cau, m.soCau, `${m.id}: số câu`);
    if (de.kyNang !== 'noi' && de.kyNang !== 'viet') assert.equal(Object.keys(de.dapAn).length, cau, `${m.id}: đáp án`);
  }
});

test('thi đủ đề: câu đầu nêu đúng số bài, số câu, số phút ở cả hai thứ tiếng', () => {
  for (const { m, de } of coMan) {
    const ps = phan(de), h = huongDanThi({ de, cheDo: 'full', phanChon: ps.map((p) => p.so), phut: m.phut });
    const muon = {
      doc: [`The test has ${ps.length} passages and ${m.soCau} questions. You have ${m.phut} minutes.`, `${ps.length} bài đọc, ${m.soCau} câu, ${m.phut} phút`],
      nghe: [`You will hear ${ps.length} parts with ${m.soCau} questions.`, `liền ${ps.length} Part (${m.soCau} câu)`],
      viet: [`The test has ${ps.length} tasks. You have ${m.phut} minutes.`, `${ps.length} bài, ${m.phut} phút`],
      sangloc: [`The screening has ${m.soCau} questions. You have ${m.phut} minutes.`, `${m.soCau} câu, ${m.phut} phút`],
    }[de.kyNang];
    assert.ok(h.en[0]!.startsWith(muon[0]!), `${m.id}: ${h.en[0]}`); assert.ok(h.vi[0]!.includes(muon[1]!), `${m.id}: ${h.vi[0]}`);
  }
});

test('Sàng lọc: 30 câu, 10 phút, không dính chữ của Reading', () => {
  const de = coMan.find((x) => x.de.kyNang === 'sangloc')!.de;
  const h = huongDanThi({ de, cheDo: 'full', phanChon: [1], phut: 10 });
  const chu = [...h.en, ...h.vi].join('\n');
  assert.doesNotMatch(chu, /passages|40 (questions|câu)|60 (minutes|phút)|bài đọc,/);
  assert.match(chu, /Questions 1–25: grammar and vocabulary.*Questions 26–30: True/); assert.match(chu, /câu 1–25 ngữ pháp và từ vựng .*; câu 26–30 True/);
});

test('luyện lẻ: số bài, số câu theo phần đã chọn; không giờ thì không doạ tự nộp', () => {
  for (const { m, de } of coMan) for (const p of phan(de)) {
    const h = huongDanThi({ de, cheDo: 'practice', phanChon: [p.so], phut: null }), en = h.en.join('\n'), vi = h.vi.join('\n');
    assert.match(en, /There is no time limit/, m.id); assert.match(vi, /không giới hạn thời gian/, m.id);
    assert.doesNotMatch(`${en}\n${vi}`, /ends automatically|tự nộp|played ONCE|\b1 (passages|parts|tasks|questions)\b/, m.id);
    if (de.kyNang === 'doc') assert.ok(en.includes(`1 passage and ${p.cau} questions`), `${m.id}: ${h.en[0]}`);
    if (de.kyNang === 'nghe') assert.ok(en.includes(`1 part and ${p.cau} questions`), `${m.id}: ${h.en[0]}`);
    if (de.kyNang === 'viet') assert.ok(en.includes(`Task ${p.so}: at least`) && !en.includes(`Task ${3 - p.so}`), `${m.id}: ${en}`);
  }
});
