/** npx tsx --test frontend/src/components/chuDeMua/canh/canh.test.ts */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CHO_MO, DUA_BAO, LOI_CHUC, VIET_CHU, X, loiHomNay, nhanNgay, soMaiNo } from './lichTet';
import { chonCo, doanTrong } from './choTrong';
import { CO_TET } from './coCanh';

const O = fileURLToPath(new URL('./', import.meta.url)), cot = (n: number, v: number) => new Float32Array(n).fill(v);
describe('tìm sân', () => {
  it('đoạn trống dài nhất, bỏ qua cột có chữ', () => { const t = cot(200, 160); for (let i = 60; i < 70; i++) t[i] = 20; assert.deepEqual(doanTrong(t, 150), { dau: 280, dai: 520 }); assert.deepEqual(doanTrong(t, 200), { dau: 0, dai: 0 }); });
  it('đủ chỗ thì bày đầy đủ, hẹp thì thu nhỏ, hẹp nữa thì bỏ chậu mai, không có chỗ thì thôi', () => {
    assert.deepEqual([chonCo(cot(120, 160), CO_TET)?.bo, chonCo(cot(120, 160), CO_TET)?.ti], [0, 1]); const nho = chonCo(cot(85, 160), CO_TET)!; assert.equal(nho.bo, 0); assert.ok(nho.ti < 0.8 && nho.ti >= 0.7);
    assert.equal(chonCo(cot(62, 160), CO_TET)?.bo, 1); assert.equal(chonCo(cot(200, 60), CO_TET), null); assert.equal(chonCo(cot(40, 160), CO_TET), null);
  });
});
describe('cảnh Tết', () => {
  it('phong bao chỉ chuyền một chiều: bàn, tay ông đồ, tay CuongMini; nhận bằng cả bước đưa và bước nhận đứng yên một chỗ', () => {
    const thu = { ban: 0, ong: 1, mini: 2 }; let t = 0; for (const b of DUA_BAO) { assert.ok(thu[b.bao] >= t); t = thu[b.bao]; } const n = DUA_BAO.filter((b) => b.mini === 'nhan'); assert.deepEqual(n.map((b) => b.x), [X.nhan, X.nhan]); assert.deepEqual(n.map((b) => b.bao), ['ong', 'mini']);
    assert.equal(DUA_BAO.at(-1)!.mini, 'om'); assert.ok(CHO_MO.every((b) => b.mini === 'om' && b.bao === 'mini')); assert.ok(VIET_CHU.every((b) => b.bao === 'ban'));
  });
  it('nhân vật không ra ngoài sân, mỗi giây không quá bốn lần đổi hình, có quãng nghỉ dài đứng yên', () => { for (const ds of [DUA_BAO, CHO_MO, VIET_CHU]) { for (const b of ds) { assert.ok(b.x >= 0 && b.x + 104 <= 340); assert.ok(b.ms >= 250); } assert.ok(ds.at(-1)!.ms >= 12_000); } });
  it('mai nở thêm mỗi ngày một bông, nở hết đúng mùng một', () => { assert.deepEqual([7, 6, 3, 1, 0, -3].map(soMaiNo), [3, 4, 7, 9, 10, 10]); assert.equal(soMaiNo(200), 7); });
  it('mỗi ngày một câu, hai ngày liền không trùng, đủ hai thứ tiếng', () => { const a = new Date(2027, 1, 5), b = new Date(2027, 1, 6); assert.notDeepEqual(loiHomNay(a), loiHomNay(b)); assert.notEqual(nhanNgay(a), nhanNgay(b)); for (const l of LOI_CHUC) assert.ok(l.vi && l.en); });
});
it('mọi cảnh: không vòng lặp, không hoạt ảnh trên svg, sân không nhận chuột', () => {
  const css = readFileSync(`${O}canh.module.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); assert.match(css, /\.san \{[^}]*pointer-events: none/); assert.doesNotMatch(css, /svg[^{,]*\{[^}]*animation|infinite/); for (const f of readdirSync(O).filter((x) => /\.tsx?$/.test(x) && !x.includes('.test.'))) assert.doesNotMatch(readFileSync(O + f, 'utf8'), /requestAnimationFrame|setInterval/, f);
});
