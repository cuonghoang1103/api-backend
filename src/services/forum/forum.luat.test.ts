import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { demCho, quaHan, sach, schemaBai, schemaDon } from './forum.luat.js';

const BAI = { title: 'Nhóm EXE101 cần 2 bạn IT', subject: 'exe101', have: 3, intro: 'Nhóm mình đang tìm thêm bạn làm sản phẩm.', roles: [{ code: 'FE', slots: 1 }, { code: 'BE', slots: 1, priority: true, needs: 'Viết được API\nBiết SQL' }] };

describe('Diễn đàn tìm nhóm: luật thuần', () => {
  it('nhận bài đủ tối thiểu, viết hoa mã môn, ô trống thành null', () => {
    const r = schemaBai.parse({ ...BAI, city: '  ', deadline: '' });
    assert.equal(r.subject, 'EXE101'); assert.equal(r.city, null); assert.equal(r.deadline, null); assert.equal(r.goal, null); assert.equal(r.roles[0]?.priority, false); assert.equal(r.roles[1]?.needs, 'Viết được API\nBiết SQL');
  });
  it('từ chối bài thiếu vị trí, tiêu đề quá ngắn, ngày bịa, vị trí khác mà không ghi tên', () => {
    for (const x of [{ roles: [] }, { title: 'abc' }, { deadline: '2027-02-31' }, { deadline: '10/01/2027' }, { have: 0 }, { roles: [{ code: 'OTHER', slots: 1 }] }, { roles: [{ code: 'FE', slots: 99 }] }, { intro: ' '.repeat(50) }]) assert.equal(schemaBai.safeParse({ ...BAI, ...x }).success, false, JSON.stringify(x));
  });
  it('bỏ ký tự ẩn và ký tự đảo chiều chữ, giữ dấu tiếng Việt và xuống dòng', () => {
    assert.equal(sach('a\u202Eb\u200Bc\r\n\r\n\r\n\r\nĐồ án'), 'abc\n\nĐồ án');
    assert.equal(schemaDon.safeParse({ roleId: 1, message: '\u200B'.repeat(20) }).success, false);
  });
  it('đếm chỗ', () => {
    assert.deepEqual(demCho(3, [{ slots: 1, filled: 0 }, { slots: 2, filled: 1 }]), { co: 4, tong: 6, con: 2 });
    assert.equal(demCho(5, [{ slots: 1, filled: 1 }]).con, 0);
  });
  it('hạn tính hết ngày theo giờ Việt Nam', () => {
    const han = new Date('2027-01-10T00:00:00Z');
    assert.equal(quaHan(han, new Date('2027-01-10T16:59:00Z')), false); // 23:59 ngày 10 ở VN
    assert.equal(quaHan(han, new Date('2027-01-10T17:01:00Z')), true); // 00:01 ngày 11 ở VN
    assert.equal(quaHan(null), false);
  });
});
