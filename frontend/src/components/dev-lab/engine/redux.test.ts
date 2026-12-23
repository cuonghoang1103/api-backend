/**
 * npx tsx --test frontend/src/components/dev-lab/engine/redux.test.ts
 * Kho không cài Redux, nên THAT là bản ghi của một lần chạy đúng các tệp mã này bằng thư viện thật ngày 23/12/2026:
 * @reduxjs/toolkit 2.17.0, react-redux 9.3.2, redux 5.0.1, immer 11.2.26, react 19.3.1, jsdom. Sửa mã trong BAI_REDUX thì phải chạy lại.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { BAI_REDUX, chayRedux } from './redux';

const THAT: Record<string, { ma: string; out: string[]; sauBam: number; man: [string, string]; moi: { cart: boolean; ui: boolean } }> = {
  loop: { ma: 'd1d1125e53', out: ['render Badge 0', 'render Theme false', 'render Badge 1'], sauBam: 3, man: ['1', 'light'], moi: { cart: true, ui: false } },
  selector: { ma: '3d290d854a', out: ['render Badge 0', 'render Theme false', 'render Badge 0', 'render Theme true'], sauBam: 4, man: ['0', 'dark'], moi: { cart: false, ui: true } },
  thunk: { ma: '76931c49b4', out: ['render Badge idle 0', 'render Theme false', 'render Badge loading 0', 'render Badge done 2'], sauBam: 3, man: ['done 2', 'light'], moi: { cart: true, ui: false } },
};
for (const b of BAI_REDUX) {
  test(`${b.ma}: console, màn hình, object mới hay cũ giống bản chạy bằng Redux Toolkit thật`, () => {
    const t = THAT[b.ma]; const a = chayRedux(b); const cuoi = a.at(-1)!;
    assert.equal(createHash('sha1').update(b.tep.map((x) => x.src).join('\n')).digest('hex').slice(0, 10), t.ma, 'mã đã đổi so với lần chạy thật');
    assert.deepEqual(cuoi.out, t.out); assert.deepEqual([cuoi.man.Badge, cuoi.man.Theme], t.man);
    const store = a.find((x) => x.pha === 'store')!; assert.deepEqual(store.moi, t.moi);
    const cho = b.ma === 'thunk' ? a.find((x) => x.tep === 'load.js' && x.pha === 'nghi')! : cuoi; assert.equal(cho.out.length, t.sauBam);
    for (const x of a) { const f = b.tep.find((y) => y.ten === x.tep); assert.ok(x.tep === null || (f && x.ln! <= f.src.split('\n').length)); assert.ok(x.ev[0] && x.ev[1]); }
  });
  test(`${b.ma}: đi một chiều, component chỉ render khi selector trả giá trị khác`, () => {
    const TT = ['dispatch', 'middleware', 'reducer', 'store', 'selector', 'render']; let truoc = -1;
    for (const x of chayRedux(b)) { const i = TT.indexOf(x.pha); if (x.pha === 'dispatch' || i < 0) { truoc = i; continue; } assert.ok(i >= truoc, `${x.pha} sau ${TT[truoc]}`); truoc = i; if (x.pha === 'render') assert.equal(x.chon.find((c) => `${c.ten}.js` === x.tep)!.doi, true); }
    const lai = (k: string) => THAT[b.ma].out.filter((x) => x.startsWith(`render ${k}`)).length - 1; const dung = b.dap[b.dung][0];
    assert.equal(dung, b.ma === 'thunk' ? String(lai('Badge')) : lai('Badge') && lai('Theme') ? 'Both' : lai('Badge') ? 'Only Badge' : 'Only Theme');
  });
}
