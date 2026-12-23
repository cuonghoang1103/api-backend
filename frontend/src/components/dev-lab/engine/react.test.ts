/** npx tsx --test frontend/src/components/dev-lab/engine/react.test.ts — chạy chính đoạn mã người học đọc bằng React thật (jsdom). */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BAI_REACT, chayReact } from './react';
import { chayReactThat } from './react-that';

for (const b of BAI_REACT) {
  test(`${b.ma}: console và chữ trên nút đúng như React thật`, () => {
    const a = chayReact(b); const cuoi = a[a.length - 1];
    const that = chayReactThat(b.src, ['Counter'], (w) => {
      w.ve(w.React.createElement(w.Ten('Counter') as never)); w.act(() => w.goc.querySelector('button')!.click()); w.act(() => w.hen.forEach((f) => f()));
      return { out: [...w.out], chu: w.goc.textContent };
    });
    assert.deepEqual(cuoi.out, that.out); assert.equal(String(cuoi.man), that.chu); assert.ok(b.chon.includes(cuoi.man!), 'đáp án phải có trong câu đoán');
    const dong = b.src.split('\n').length; for (const x of a) { assert.ok(x.ln === null || (x.ln >= 1 && x.ln <= dong)); assert.ok(x.ev[0] && x.ev[1]); }
    assert.ok(a.every((x) => x.anhChup[0].count === 0), 'ảnh chụp của render 1 không bao giờ đổi');
  });
}
test('dòng tô đúng chỗ: setCount, useState, handleClick, return', () => {
  for (const b of BAI_REACT) {
    const l = b.src.split('\n'); assert.match(l[b.dongState - 1], /useState/); assert.match(l[b.dongHandler - 1], /handleClick/); assert.match(l[b.dongTra - 1], /return </);
    for (const p of b.phep) assert.match(l[(p.k === 'dat' ? p.d(0).ln : p.ln) - 1], p.k === 'dat' ? /setCount/ : p.k === 'log' ? /console\.log/ : /setTimeout/);
  }
});
