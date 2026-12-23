/** npx tsx --test frontend/src/components/dev-lab/engine/rag.test.ts — chạy chính đoạn mã trên màn hình với phép cắt và chấm điểm thật. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BAI_RAG, cat, chayRag, giong, MA_RAG, NGUONG, TAI_LIEU, tu, type Manh, type TaiLieu } from './rag';

for (const b of BAI_RAG) for (const kieu of ['doan', 'cau'] as const) for (const bo of [true, false]) for (const n of [0, 1] as const) {
  test(`${b.ma} cắt theo ${kieu}, ${bo ? 'bỏ' : 'giữ'} bản cũ, ${n ? 'vi' : 'en'}: cùng mảnh, cùng thứ tự với mã thật`, () => {
    let nhan: Manh[] | null = null; const model = (_: string, best: Manh[]) => { nhan = best; return 'model'; };
    const ask = new Function('cut', 'words', 'alike', 'model', `${MA_RAG}\nreturn ask;`)(cat(kieu, n), tu, giong, model) as (q: string, d: readonly TaiLieu[]) => string;
    const ra = ask(b.hoi[n], TAI_LIEU.filter((d) => !(bo && d.cu))); const a = chayRag(b, kieu, bo, n); const cuoi = a.at(-1)!; const thay = cuoi.dat.map((i) => cuoi.manh[i]);
    if (!nhan) { assert.equal(ra, 'not in the documents'); assert.equal(thay.length, 0); assert.equal(cuoi.tra!.kieu, 'khong'); assert.ok(!cuoi.dua); }
    else { const m = nhan as Manh[]; assert.deepEqual(thay.map((x) => [x.nguon, x.text, x.score]), m.map((x) => [x.nguon, x.text, x.score])); assert.ok(m.every((x) => x.score >= NGUONG)); assert.ok(m.some((x) => x.nguon === cuoi.tra!.nguon), 'nguồn ghi ra phải là mảnh model đã nhận'); }
  });
}
test('bốn thẻ kể đúng chuyện của mình, hai thứ tiếng như nhau', () => {
  const ket = (ma: string, k?: 'doan' | 'cau', bo?: boolean) => [0, 1].map((n) => { const b = BAI_RAG.find((x) => x.ma === ma)!; const t = chayRag(b, k ?? b.cat, bo ?? b.bo, n as 0 | 1).at(-1)!.tra!; return `${t.kieu} ${t.nguon}`; });
  assert.deepEqual(ket('hit'), Array(2).fill('dung returns.md §1')); assert.deepEqual(ket('cut'), Array(2).fill('sai returns.md §1')); assert.deepEqual(ket('cut', 'doan'), Array(2).fill('dung returns.md §1'));
  assert.deepEqual(ket('none'), Array(2).fill('khong null')); assert.deepEqual(ket('old'), Array(2).fill('sai returns-2024.md §1')); assert.deepEqual(ket('old', 'doan', true), Array(2).fill('dung returns.md §1'));
});
test('điểm tính tay: 3 từ chung, 4 từ trong câu hỏi, 6 từ trong mảnh', () => { assert.equal(giong(['a', 'b', 'c', 'x'], ['a', 'b', 'c', 'd', 'e', 'f']).toFixed(4), (3 / Math.sqrt(24)).toFixed(4)); assert.deepEqual(tu('Hàng vỡ được trả lại, HÀNG vỡ!'), ['hàng', 'vỡ', 'trả', 'lại']); assert.equal(giong([], ['a']), 0); });
test('dòng tô có thật, có lời hai thứ tiếng, từ in ra ở bước chấm điểm có trong mảnh cao nhất', () => {
  const l = MA_RAG.split('\n'); const mong: Record<number, RegExp> = { 2: /cut/, 3: /words\(question/, 4: /alike/, 7: /slice\(0, 2/, 8: /0\.25/, 9: /not in the documents/, 10: /model\(/ };
  for (const b of BAI_RAG) for (const n of [0, 1] as const) for (const x of chayRag(b, b.cat, b.bo, n)) { if (x.ln) assert.match(l[x.ln - 1], mong[x.ln]); assert.ok(x.ev[0] && x.ev[1]); }
});
