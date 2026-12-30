/**
 * Lời CuongMini nói ở trang làm bài: chào theo dạng bài, gợi ý MỘT bước khi sai, không lộ đáp án.
 *   npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/components/code-lab/kiemBai/banHoc.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DANG_BAI, dangBai, keoCham, loiChao, type DangBai } from './banHoc';

const E = (o: object) => ({ title: 'x', tags: [], kind: 'practice', language: 'javascript', ...o }) as never;
const K = (o: object) => ({ i: 0, dat: false, moTa: 'm', ...o });
const C = (o: object) => ({ ketQua: null, bienDich: null, loiNap: null, ...o }) as never;
const cau = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean).length;

describe('CuongMini học cùng ở Code Lab', () => {
  it('nhận ra dạng bài từ cách chấm, nhãn và tên', () => {
    const d = (o: object, k: string | null = null): DangBai => dangBai(E(o), k); assert.equal(d({}, 'choice'), 'docMa'); assert.equal(d({ tags: ['debug'] }, 'js'), 'suaLoi'); assert.equal(d({ title: 'Fix the bug in cart|||Sửa lỗi giỏ hàng' }, 'js'), 'suaLoi');
    assert.equal(d({}, 'mutation'), 'vietTest'); assert.equal(d({}, 'sql-pg'), 'duLieu'); assert.equal(d({}, 'react'), 'giaoDien'); assert.equal(d({ kind: 'project' }, 'js'), 'duAn'); assert.equal(d({ tags: ['interview'] }, 'js'), 'phongVan'); assert.equal(d({}, 'js'), 'vietHam'); assert.equal(d({ language: 'java' }, 'manual'), 'chayTaiMay'); assert.equal(d({}, null), 'chayTaiMay');
    assert.equal(d({ title: 'Prefix sum', tags: ['prefix'] }, 'js'), 'vietHam');
  });
  it('dạng nào cũng có lời chào ngắn, đủ hai tiếng, không gạch ngang dài', () => { for (const m of DANG_BAI) { const [vi, en] = loiChao(m); assert.ok(vi && en && vi !== en); for (const s of [vi, en]) { assert.ok(s.length <= 120, s); assert.ok(cau(s) <= 2, s); assert.doesNotMatch(s, /[—–]/); } } });
  it('lỗi biên dịch: chỉ dòng đầu tiên máy báo', () => {
    assert.match(keoCham(C({ bienDich: 'Solution.java:12: error: \';\' expected\nSolution.java:20: error: x' }))![0], /dòng 12/); assert.match(keoCham(C({ loiNap: 'SyntaxError: Unexpected token (3:14)' }))![1], /line 3/); assert.match(keoCham(C({ loiNap: '  File "solution.py", line 7\nSyntaxError' }))![0], /dòng 7/); assert.ok(keoCham(C({ loiNap: 'SyntaxError: x' })));
  });
  it('kiểm đầu tiên trượt: nói lệch kiểu gì, không bao giờ nhắc kết quả đúng', () => {
    const [vi, en] = keoCham(C({ ketQua: [K({ dat: true }), K({ i: 1, mong: '"BiMat"', thay: '"bimat"' }), K({ i: 2, mong: '3', thay: '4' })] }))!; assert.match(vi, /Kiểm 2/); assert.match(vi, /hoa/); assert.match(en, /Test 2/);
    for (const [mong, thay] of [['BIMAT', 'undefined'], ['BIMAT', 'null'], ['BIMAT', 'TypeError: Cannot read properties of undefined'], ['BIMAT', 'x'], ['12345', '1'], ['[1,777]', '[1]'], ['BIMAT', '']]) { const r = keoCham(C({ ketQua: [K({ mong, thay })] }))!; assert.ok(r, thay); assert.doesNotMatch(r.join(' '), /BIMAT|12345|777/); assert.ok(cau(r[0]) <= 3, r[0]); }
    assert.match(keoCham(C({ ketQua: [K({ mong: '1', thay: 'undefined' })] }))![0], /return/); assert.match(keoCham(C({ ketQua: [K({ mong: '1', thay: 'TypeError: x is not a function' })] }))![0], /TypeError/);
  });
  it('kiểm chỉ báo đạt hay không (web, đột biến) thì nhắc đọc mô tả, không nói bừa về return', () => { const r = keoCham(C({ ketQua: [K({})] }))!; assert.match(r[0], /mô tả/); assert.doesNotMatch(r[0], /return/); });
  it('chỉ trượt kiểm ẩn thì gợi thử giá trị rỗng, biên; đạt hết hay chưa chấm thì không nói', () => { assert.match(keoCham(C({ ketQua: [K({ dat: true }), K({ i: 5, an: true })] }))![0], /[Kk]iểm ẩn/); assert.equal(keoCham(C({ ketQua: [K({ dat: true })] })), null); assert.equal(keoCham(C({})), null); assert.equal(keoCham(C({ ketQua: [K({ boQua: 'x' })] })), null); });
  it('Java so chữ in ra: nói đúng loại lỗi, không khuyên "return", không lộ chữ mẫu', () => {
    assert.equal(dangBai(E({}), 'java'), 'inRa'); const J = (o: object) => keoCham(C({ ketQua: [K({ mong: 'BIMAT\n', ...o })] }), true)!;
    for (const [o, vi] of [[{ thay: '', loi: 'Quá giờ: chương trình chưa chịu dừng.' }, /không dừng/], [{ thay: 'x', loi: 'Chương trình dừng vì lỗi:\nException in thread "main" java.lang.ArithmeticException: / by zero' }, /ArithmeticException/], [{ mong: undefined, thay: undefined, loi: 'Tại: Main.java:3' }, /luật/], [{ thay: '' }, /chưa in ra gì/]] as [object, RegExp][]) {
      const r = J(o); assert.match(r[0], vi, JSON.stringify(o)); assert.doesNotMatch(r.join(' '), /return|BIMAT/); assert.ok(r[1]);
    }
  });
});
