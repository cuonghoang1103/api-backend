import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chuanHoaGiaoDien, docVoKhoa } from './giaoDienWeb.js';

it('voKhoa: cài đặt cũ chưa có trường này, hoặc giá trị lạ ⇒ mặc định của khoá', () => {
  assert.deepEqual(chuanHoaGiaoDien({ nenAdmin: 'xanh' }).voKhoa, { nhat: 'moi', anh: 'moi', trung: 'moi', sanh: 'moi' });
  assert.deepEqual(chuanHoaGiaoDien({ voKhoa: { nhat: 'cu', anh: 'v9', la: 'cu' } }).voKhoa, { nhat: 'cu', anh: 'moi', trung: 'moi', sanh: 'moi' });
  assert.equal(chuanHoaGiaoDien({ nenAdmin: 'xanh', voKhoa: 'hỏng' }).nenAdmin, 'xanh');
});

it('yêu cầu đổi của admin: khoá hoặc giá trị lạ thì từ chối cả yêu cầu', () => {
  assert.deepEqual(docVoKhoa({ nhat: 'cu' }), { nhat: 'cu' });
  for (const x of [null, 'cu', [], {}, { nhat: 'v2' }, { phap: 'cu' }, { nhat: 'cu', la: 'moi' }]) assert.equal(docVoKhoa(x), null);
});
