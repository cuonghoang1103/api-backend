import assert from 'node:assert/strict';
import test from 'node:test';
import { boKyTuAn, docCauHoi } from './cauHoiAi.js';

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
