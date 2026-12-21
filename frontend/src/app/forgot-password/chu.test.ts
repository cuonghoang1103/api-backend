import assert from 'node:assert/strict';
import test from 'node:test';
import { CHU_QUEN_MK, loiApi, loiMatKhau } from './chu';

test('loiMatKhau: báo đúng lỗi đầu tiên', () => {
  assert.equal(loiMatKhau('Ngan1!', 'Ngan1!'), 'dai');
  assert.equal(loiMatKhau('thieu-chu-hoa-1', 'x'), 'hoa');
  assert.equal(loiMatKhau('DuDieuKien123', 'x'), 'dacBiet');
  assert.equal(loiMatKhau('DuDieuKien123!', 'khac'), 'khop');
  assert.equal(loiMatKhau('DuDieuKien123!', 'DuDieuKien123!'), null);
});

test('loiApi: theo mã, không theo câu tiếng Việt; bản EN không lẫn tiếng Việt', () => {
  const t = CHU_QUEN_MK.en;
  assert.deepEqual(loiApi(t, { response: { status: 400, data: { code: 'INVALID_OTP', message: 'Bạn đã nhập sai quá nhiều lần.' } } }, 'x'), { cau: t.maSai, maSai: true });
  assert.equal(loiApi(t, { response: { status: 429 } }, 'x').cau, t.loiNhieu);
  assert.equal(loiApi(t, new Error('mạng'), 'x').cau, 'x');
  assert.doesNotMatch(JSON.stringify(t) + t.daGui('a@b.c') + t.guiLaiSau('1:00'), /[ăâđêôơưạảấầẩậắằặẻẽếềểệịọỏốồổộớờởợụủứừửự]/i);
});
