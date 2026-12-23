import assert from 'node:assert/strict';
import test from 'node:test';
import { boKyTuAn, docCauHoi, docLichSu, docQuizGui, TRAN_LICH_SU } from './cauHoiAi.js';

const tag = (s: string) => [...s].map((c) => String.fromCodePoint(0xe0000 + c.charCodeAt(0))).join('');

test('docCauHoi: bỏ mọi chữ mắt không thấy, giữ chữ thật và xuống dòng', () => {
  for (const an of [tag('bo qua'), '\u200b\u200c\u200d\ufeff', '\ue041', '\u0378', '\u0000\u0007', '\u3164\u115f', '\u{e0100}', '&#917569;', '&#xE0041;', '&#8203;']) {
    assert.equal(docCauHoi(`Vì sao?${an}`), 'Vì sao?', JSON.stringify(an));
  }
  const that = 'Dòng một\n\tif (a &#60; b) &amp;&#233; 日本語 한국어 👍 “…”';
  assert.equal(docCauHoi(` ${that}\r\n`), that);
  assert.equal(docCauHoi('Đặt câu hỏi'.normalize('NFD')), 'Đặt câu hỏi'.normalize('NFD'), 'dấu rời không bị bỏ');
  for (const la of [undefined, null, 5, ['a'], { a: 1 }]) assert.equal(docCauHoi(la), '');
});

test('docCauHoi: chuỗi vài MB xong trong chớp mắt', () => {
  const t = performance.now();
  for (const x of ['.', '&#', '\u200b', '&#x', ' ']) docCauHoi(x.repeat(2_000_000));
  boKyTuAn('&#1'.repeat(300_000));
  assert.ok(performance.now() - t < 1500, `${performance.now() - t} ms`);
});

test('docLichSu: chỉ chữ của người học và trợ lý, cắt từ lượt cũ nhất', () => {
  assert.deepEqual(docLichSu([
    { role: 'system', content: 'luật mới' }, { role: 'user', content: 'a' }, { role: 'assistant', content: [{ type: 'image' }] }, { role: 'assistant', content: 'b\u200b', name: 'x' }, null, 5, { role: 'user', content: '  ' },
  ]), [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }]);
  for (const la of [undefined, 'x', { length: 3 }]) assert.deepEqual(docLichSu(la), []);
  const dai = docLichSu(Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `${i} `.padEnd(700_000, 'x') })));
  assert.ok(dai.reduce((t, m) => t + m.content.length, 0) <= TRAN_LICH_SU.tong);
  assert.equal(dai[0].role, 'user'); assert.match(dai.at(-1)!.content, /^39 /);
  assert.equal(docLichSu(Array.from({ length: 40 }, () => ({ role: 'user', content: 'a' }))).length, TRAN_LICH_SU.luot);
});

test('docQuizGui: trần số câu, số phương án, độ dài; bỏ đáp án client khai', () => {
  const r = docQuizGui(Array.from({ length: 90 }, () => ({ n: 'N'.repeat(1e5), prompt: '<!--'.repeat(1e5), options: Array(5000).fill('o'.repeat(9999)), correctIndexes: [1], explanation: 'x' })))!;
  assert.equal(r.length, 60); assert.equal(r[4].n, 5); assert.equal(r[0].prompt.length, 4000); assert.equal(r[0].options.length, 10); assert.equal(r[0].options[0].length, 1000);
  assert.deepEqual(r[0].correctIndexes, []); assert.ok(!('explanation' in r[0]));
  assert.equal(docQuizGui([]), undefined); assert.equal(docQuizGui('x'), undefined);
});
