/** npx tsx --test frontend/src/components/dev-lab/engine/effect.test.ts — chạy chính đoạn mã người học đọc bằng React thật (jsdom). */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BAI_EFFECT, chayEffect, dongCua, VIEC } from './effect';
import { chayReactThat } from './react-that';

for (const b of BAI_EFFECT) {
  test(`${b.ma}: console sau từng việc đúng như React thật`, () => {
    const that = chayReactThat(b.src, ['Room'], (w) => {
      const E = w.React.createElement; const sau: { out: string[]; chu: string | null; lop: string | null }[] = [];
      for (const v of VIEC) { const con = v.p ? E(w.Ten('Room') as never, v.p as never) : null; w.ve(b.nghiem ? E(w.React.StrictMode, null, con) : con); sau.push({ out: [...w.out], chu: w.goc.textContent, lop: w.goc.querySelector('p')?.className ?? null }); }
      return sau;
    });
    const a = chayEffect(b);
    VIEC.forEach((_, k) => { const x = a.filter((y) => y.viec === k).at(-1)!; assert.deepEqual(x.out, that[k].out, `việc ${k + 1}`); assert.equal(x.man?.id ?? '', that[k].chu); assert.equal(x.man?.theme ?? null, that[k].lop); });
    const cuoi = a.at(-1)!; assert.equal(cuoi.noi, cuoi.out.filter((x) => x.startsWith('connect')).length); assert.ok(b.chon.includes(cuoi.noi));
    assert.equal(cuoi.mo.length, cuoi.noi - cuoi.out.filter((x) => x.startsWith('disconnect')).length); assert.equal(cuoi.mo.length > 0, b.ma === 'leak');
  });
  test(`${b.ma}: dòng tô đúng, effect không bao giờ chạy trước commit`, () => {
    const l = b.src.split('\n'); const D = dongCua(b); assert.match(l[D.log - 1], /'render'/); assert.match(l[D.noi - 1], /connect/); assert.match(l[D.phu - 1], /^ {2}\}/); assert.equal(D.don > 0, b.don);
    for (const [i, x] of chayEffect(b).entries()) { assert.ok(x.ln !== 0, `bước ${i}`); assert.ok(x.ev[0] && x.ev[1]); if (x.pha === 'setup') assert.ok(x.man, 'DOM đã có khi setup'); }
  });
}
