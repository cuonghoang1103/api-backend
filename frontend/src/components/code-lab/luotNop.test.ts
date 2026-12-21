/**
 * Lượt nộp × đề đa ngôn ngữ (mục 66 + 69):
 *   npx tsx --test frontend/src/components/code-lab/luotNop.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filesSauKhiNap, ngonCuaLuot, nhanhNhatTheoNgon, seMatBanNhap, tepCuaLuot, loiGiaiCoNgon, cungNoiDung } from './luotNop';

const js = (code: string) => ({ name: 'solution.js', language: 'javascript', code });
const py = (code: string) => ({ name: 'solution.py', language: 'python', code });
const jv = (code: string) => ({ name: 'Solution.java', language: 'java', code });

describe('ngonCuaLuot', () => {
  it('suy từ gradeKind', () => {
    assert.equal(ngonCuaLuot({ gradeKind: 'java' }), 'java');
    assert.equal(ngonCuaLuot({ gradeKind: 'python' }), 'python');
    assert.equal(ngonCuaLuot({ gradeKind: 'js' }), 'javascript');
    assert.equal(ngonCuaLuot({ gradeKind: 'react' }), 'javascript');
    assert.equal(ngonCuaLuot({ gradeKind: null }), 'javascript');
  });
});

describe('filesSauKhiNap — tái hiện mục 69', () => {
  const hienTai = [js('// JS đang gõ'), py('# nháp Python chưa lưu\ndef f(): pass')];
  const luotJs = [js('function f() { return 1; }'), py('# code khởi đầu Python')];

  it('đề đa ngôn ngữ: nạp lượt JS chỉ thay tệp JS, GIỮ nháp Python', () => {
    const r = filesSauKhiNap(hienTai, luotJs, 'javascript');
    assert.equal(r.find((f) => f.name === 'solution.js')!.code, 'function f() { return 1; }');
    assert.equal(r.find((f) => f.name === 'solution.py')!.code, '# nháp Python chưa lưu\ndef f(): pass');
  });

  it('đề một ngôn ngữ: thay toàn bộ như cũ', () => {
    assert.deepEqual(filesSauKhiNap(hienTai, [js('x')], null), [js('x')]);
  });

  it('lượt không có tệp của ngôn ngữ đó ⇒ không đụng gì', () => {
    assert.deepEqual(filesSauKhiNap(hienTai, [js('x')], 'java'), hienTai);
  });
});

describe('seMatBanNhap', () => {
  it('nạp lại bản Python đã xoá comment nháp ⇒ CÓ cảnh báo', () => {
    const cu = [py('def f():\n    # thử cách 2\n    return 2')];
    const moi = [py('def f():\n    return 2')];
    assert.equal(seMatBanNhap(cu, moi, 'python'), true);
  });
  it('cùng nội dung (khác khoảng trắng cuối dòng) ⇒ không hỏi', () => {
    assert.equal(seMatBanNhap([py('a = 1  \r\n')], [py('a = 1\n')], 'python'), false);
  });
  it('bản hiện tại là code khởi đầu ⇒ không hỏi', () => {
    assert.equal(seMatBanNhap([jv('class Solution {}')], [jv('class Solution { int f() { return 1; } }')], 'java', [jv('class Solution {}')]), false);
  });
  it('chỉ xét tệp của ngôn ngữ được nạp', () => {
    const cu = [js('// nháp JS'), py('x = 1')];
    const sau = [js('// nháp JS'), py('x = 2')];
    assert.equal(seMatBanNhap(cu, sau, 'javascript'), false);
    assert.equal(seMatBanNhap(cu, sau, 'python'), true);
  });
});

describe('nhanhNhatTheoNgon', () => {
  it('tách theo ngôn ngữ, bỏ lượt chưa đạt / thiếu ms', () => {
    const luot = [
      { accepted: true, ms: 900, gradeKind: 'js' },
      { accepted: true, ms: 120, gradeKind: 'js' },
      { accepted: true, ms: 50, gradeKind: 'java' },
      { accepted: false, ms: 10, gradeKind: 'python' },
      { accepted: true, ms: null, gradeKind: 'python' },
      { accepted: true, ms: 2100, gradeKind: 'python' },
    ];
    assert.deepEqual(nhanhNhatTheoNgon(luot).map((x) => [x.ngon, x.luot.ms]), [['javascript', 120], ['java', 50], ['python', 2100]]);
  });
});

describe('phụ trợ', () => {
  it('tepCuaLuot bỏ câu trả lời trắc nghiệm', () => {
    assert.deepEqual(tepCuaLuot({ q1: 'a' }), []);
    assert.deepEqual(tepCuaLuot([js('a'), { foo: 1 }]), [js('a')]);
  });
  it('loiGiaiCoNgon', () => {
    assert.equal(loiGiaiCoNgon([{ name: 'solution.js' }], 'java'), false);
    assert.equal(loiGiaiCoNgon([{ name: 'solution.js' }], 'javascript'), true);
  });
  it('cungNoiDung không phụ thuộc thứ tự tệp', () => {
    assert.equal(cungNoiDung([js('a'), py('b')], [py('b'), js('a')]), true);
  });
});
