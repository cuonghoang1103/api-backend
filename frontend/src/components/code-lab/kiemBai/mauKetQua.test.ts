/** Gom kết quả mẫu của một đề. npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/components/code-lab/kiemBai/mauKetQua.test.ts */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layMau, timCa } from './mauKetQua';

const E = (o: object) => ({ examplesJson: null, starterCodeJson: null, problemHtml: '', problemHtmlVi: null, testsJson: null, ...o }) as never;
describe('kết quả mẫu của đề', () => {
  it('lấy từ ví dụ, tách bản Việt, Anh', () => { assert.deepEqual(layMau(E({ examplesJson: [{ input: '1\n', output: 'A|||B' }, { input: '2', output: '' }] }), 'vi'), [{ nhap: '1\n', ra: 'B' }]); assert.equal(layMau(E({ examplesJson: [{ input: '', output: 'A|||B' }] }), 'en')[0].ra, 'A'); });
  it('thêm các ca trong tests/ mà ví dụ chưa có, không lặp', () => { const m = layMau(E({ examplesJson: [{ input: 'a\n', output: 'x\n' }], starterCodeJson: [{ name: 'tests/2.in', code: 'b\n' }, { name: 'tests/2.out', code: 'y\n' }, { name: 'tests/1.in', code: 'a\n' }, { name: 'tests/1.out', code: 'x\n' }, { name: 'tests/10.out', code: 'z\n' }] }), 'vi'); assert.deepEqual(m.map((x) => [x.nhap, x.ra]), [['a\n', 'x\n'], ['b\n', 'y\n'], ['', 'z\n']]); });
  it('đề Python chạy cả chương trình: lấy chữ in ra của kiểm mẫu, bỏ kiểm ẩn', () => { assert.deepEqual(layMau(E({ testsJson: { loai: 'py', kiem: [{ kiem: 'chay', nhap: '3', mongDoi: '9' }, { goi: 'f(1)', mongDoi: '1' }, { kiem: 'chay', an: true, mongDoi: 'BÍ MẬT' }] } }), 'vi'), [{ nhap: '3', ra: '9' }]); });
  it('đề cũ: bóc ví dụ từ thân đề; không có thì rỗng', () => { assert.deepEqual(layMau(E({ problemHtml: '<p>Bài</p><pre>Input: 3\nOutput: 9</pre>' }), 'vi').map((m) => m.ra), ['9']); assert.deepEqual(layMau(E({ problemHtml: '<p>Không có gì</p>' }), 'vi'), []); });
  it('dán nhầm ca khác thì nhận ra', () => { const m = [{ nhap: '1', ra: 'a\nb' }, { nhap: '2', ra: 'c\nd' }]; assert.equal(timCa(m, '$ java Main\nc\nd', 0), 1); assert.equal(timCa(m, 'a\nb', 0), 0); assert.equal(timCa(m, 'sai', 0), 0); });
  it('ví dụ bị rút gọn trỏ tới tests/1.out: lấy bản đủ, không so với bản cụt; thiếu tệp thì bỏ', () => { const cut = { input: '5', output: 'a\nb\n… (+2 lines — full expected output: tests/1.out)' }; assert.deepEqual(layMau(E({ examplesJson: [cut], starterCodeJson: [{ name: 'tests/1.in', code: '5\n' }, { name: 'tests/1.out', code: 'a\nb\nc\nd\n' }] }), 'vi'), [{ nhap: '5\n', ra: 'a\nb\nc\nd\n' }]); assert.deepEqual(layMau(E({ examplesJson: [cut, { input: '6', output: 'z' }] }), 'vi'), [{ nhap: '6', ra: 'z' }]); });
  it('"(no input)" là lời ghi chú, không phải chữ gõ vào', () => { assert.equal(layMau(E({ examplesJson: [{ input: '(no input)|||(không nhập gì)', output: 'x' }] }), 'vi')[0].nhap, ''); assert.equal(layMau(E({ examplesJson: [{ input: '(no input)', output: 'x' }] }), 'en')[0].nhap, ''); });
});
