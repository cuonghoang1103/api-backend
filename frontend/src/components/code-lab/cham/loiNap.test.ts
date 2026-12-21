/**
 *   npx tsx --test frontend/src/components/code-lab/cham/loiNap.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { tachLoiNap, nhanLoiNap } from './loiNap';

const kq = (dat: boolean, thay?: string, extra: Record<string, unknown> = {}) => ({ i: 0, dat, thay, ...extra });

describe('tachLoiNap — tái hiện mục 70 (lỗi cú pháp App.js lặp ở mọi kiểm)', () => {
  const loi = 'Lỗi cú pháp ở src/App.js: Unexpected token (12:5)';
  it('6 kiểm cùng một lỗi sucrase ⇒ nhận ra, giữ vị trí', () => {
    assert.equal(tachLoiNap(Array.from({ length: 6 }, () => kq(false, loi))), loi);
  });
  it('kiểm mã nguồn vẫn đạt + các kiểm khác cùng lỗi ⇒ vẫn là lỗi biên dịch', () => {
    assert.equal(tachLoiNap([kq(true), kq(false, loi), kq(false, loi)]), loi);
  });
  it('lỗi khác nhau ⇒ không gộp', () => {
    assert.equal(tachLoiNap([kq(false, loi), kq(false, 'mong đợi 3, nhận 4')]), null);
  });
  it('JS: lỗi khi nạp main.js', () => {
    assert.equal(tachLoiNap([kq(false, 'lỗi khi nạp main.js: SyntaxError: Unexpected end of input')]), 'lỗi khi nạp main.js: SyntaxError: Unexpected end of input');
  });
  it('Python: SyntaxError (dòng 3)', () => {
    assert.equal(tachLoiNap([kq(false, 'SyntaxError: invalid syntax (dòng 3)'), kq(false, 'SyntaxError: invalid syntax (dòng 3)')]), 'SyntaxError: invalid syntax (dòng 3)');
  });
  it('lỗi máy chấm / mạng KHÔNG coi là lỗi code', () => {
    assert.equal(tachLoiNap([kq(false, 'nạp code quá 30 giây (vòng lặp vô hạn ở cấp module?)')]), null);
    assert.equal(tachLoiNap([kq(false, 'khung chấm không phản hồi (mạng chậm, CDN không tải được, hay vòng lặp vô hạn?)')]), null);
  });
  it('đạt hết / sai đáp án thường ⇒ null; kiểm bỏ qua không tính', () => {
    assert.equal(tachLoiNap([kq(true)]), null);
    assert.equal(tachLoiNap([kq(false, 'mong đợi 1')]), null);
    assert.equal(tachLoiNap([kq(false, 'bỏ', { boQua: 'không làm được ở đây' }), kq(false, loi)]), loi);
  });
  it('nhãn', () => {
    assert.equal(nhanLoiNap(loi), 'cu-phap');
    assert.equal(nhanLoiNap('lỗi khi nạp main.js: ReferenceError: x is not defined'), 'nap');
  });
});
