import test from 'node:test';
import assert from 'node:assert/strict';
import { chuVietLot, coDauViet, giongHet } from './chu-viet-khong-dau.mjs';

test('bắt chữ Việt không dấu trong bản tiếng Anh', () => {
  for (const x of ['ai, where from, by what means', 'Sai', 'xem', 'run B: xong luc 18:15', 'trang', 'Read the log khi it stops', 'who, qua, theo']) assert.ok(chuVietLot(x).length, x);
});
test('không bắt nhầm câu tiếng Anh, viết tắt, tên riêng, mã, tên tệp', () => {
  for (const x of ['AI writes the code', 'An and Trang review it', 'Ask Binh', 'You can do it in ten minutes', 'She sang a song', 'Open `trang.sai` first', 'demo3/qua-da-fake.test.js is red', 'if (sai[ip]>0) print', 'Make hay while the sun shines', 'You may ban the user', 'the ra register', 'vi is a text editor', 'Pass the mang-di-dong folder', 'A LAN cable', 'Read doc and tin files',
  ]) assert.deepEqual(chuVietLot(x), [], x);
});
test('nhãn giống hệt ở hai thứ tiếng: quên dịch thì nghi, thuật ngữ chung thì không', () => {
  const r = giongHet({ a: 'Sai', b: { c: 'commit', d: 'Chạy' }, e: ['xem'] }, { a: 'Sai', b: { c: 'commit', d: 'Run' }, e: ['xem'] });
  assert.deepEqual(r.map((x) => [x.duong, x.nghi]), [['a', true], ['b.c', false], ['e.0', true]]);
});

test('café, résumé, 500đ không bị coi là chữ Việt sót', () => {
  for (const x of ['a website for a café', 'your résumé', 'costs 500đ']) assert.equal(coDauViet(x), false, x);
  for (const x of ['chạy', 'the lượt count', 'đỏ']) assert.equal(coDauViet(x), true, x);
});
