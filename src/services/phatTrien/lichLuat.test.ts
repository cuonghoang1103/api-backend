import assert from 'node:assert/strict';
import { test } from 'node:test';
import { danhDauChongGio, goiYTuan, kyLap, ngayTrongTuan } from './lichLuat.js';
import { gioDiaPhuong, lucDiaPhuong, ngayDiaPhuong, tuanCanNhin } from './ngay.js';
import { canOn } from './onLai.js';

test('ôn từ ngày viết theo hồ sơ, bỏ lượt đã ôn và hỏi lại vào hôm sau khi chưa nhớ', () => {
  const v = { hocDuocLuc: new Date('2026-12-31T17:15:00Z'), onLanCuoi: null, onLaiNgay: null };
  const tz = 'Asia/Ho_Chi_Minh';
  const ngay = (n: number) => '2027-01-' + String(n).padStart(2, '0');
  for (const n of [1, 2, 3, 4, 8, 9, 22, 23]) {
    assert.equal(canOn(v, ngay(n), tz), [2, 4, 8, 22].includes(n));
  }
  assert.equal(canOn(v, ngay(1), 'UTC'), true);
  assert.equal(canOn({ ...v, onLanCuoi: ngay(2) }, ngay(2), tz), false);
  const quen = { ...v, onLanCuoi: ngay(2), onLaiNgay: ngay(3) };
  assert.equal(canOn(quen, ngay(2), tz), false);
  assert.equal(canOn(quen, ngay(3), tz), true);
  assert.equal(canOn(quen, ngay(5), tz), true);
});

test('chồng giờ đánh dấu cả hai phía, kể cả khoảng lồng nhau, tách ngày và bỏ giờ trống', () => {
  const muc = (batDau: string | null, ketThuc: string | null, ngay = '2027-01-01') => ({ ngay, batDau, ketThuc });
  const ds = danhDauChongGio([
    muc('09:00', '09:30'), muc('08:00', '10:00'), muc('08:15', '08:45'),
    muc('10:00', '11:00'), muc('10:30', null), muc(null, null), muc('08:00', '10:00', '2027-01-02'),
  ]);
  assert.deepEqual(ds.map(v => v.chongGio), [true, true, true, false, false, false, false]);
  assert.deepEqual(danhDauChongGio([muc('09:00', '10:00'), muc('09:00', '10:00')]).map(v => v.chongGio), [true, true]);
  const khuya = [muc('23:30', '00:30'), muc('23:45', '00:00'), muc('00:15', '01:00', '2027-01-02')];
  assert.deepEqual(danhDauChongGio(khuya).map(v => v.chongGio), [true, true, false]);
});

test('tuần qua năm mới, cửa sổ nhìn lại và ranh giới lặp', () => {
  const ngay = ngayTrongTuan('2027-01-01');
  assert.deepEqual(ngay, ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(tuanCanNhin('2027-01-03', '17:59'), null);
  assert.equal(tuanCanNhin('2027-01-03', '18:00'), ngay[0]);
  assert.equal(tuanCanNhin('2027-01-04', '23:59'), ngay[0]);
  assert.equal(tuanCanNhin('2027-01-05', '00:00'), null);
  const v = { date: '2026-12-31', scope: 'today' };
  assert.equal(kyLap({ ...v, repeat: 'daily' }, '2027-01-01'), '2027-01-01');
  assert.equal(kyLap({ ...v, repeat: 'weekly' }, '2027-01-01'), null);
  assert.equal(kyLap({ ...v, repeat: 'weekly' }, '2027-01-04'), '2027-01-04');
  assert.equal(kyLap({ ...v, repeat: 'monthly' }, '2027-01-01'), '2027-01-01');
});

test('giờ hồ sơ qua nửa đêm, lệch 45 phút và đổi giờ mùa hè', () => {
  for (const [tz, luc] of [['Asia/Ho_Chi_Minh', '2026-12-31T17:15:00.000Z'], ['Asia/Kathmandu', '2026-12-31T18:30:00.000Z']]) {
    const d = lucDiaPhuong('2027-01-01', '00:15', tz)!;
    assert.equal(d.toISOString(), luc);
    assert.equal(ngayDiaPhuong(d, tz), '2027-01-01');
    assert.equal(gioDiaPhuong(d, tz), '00:15');
  }
  const tz = 'America/New_York';
  assert.equal(lucDiaPhuong('2027-03-14', '02:30', tz), null);
  assert.equal(lucDiaPhuong('2027-11-07', '01:30', tz)?.toISOString(), '2027-11-07T05:30:00.000Z');
});

test('gợi ý có biến, ưu tiên điểm tốt và giới hạn 2 mã', () => {
  const so = { ngayCoLam: 0, viec: { dat: 0, xong: 0 }, lop: { co: 0, vang: 0, phep: 0 }, hayHoan: [], nghi: [] };
  assert.deepEqual(goiYTuan(so), [{ ma: 'TUAN_TRONG', bien: {} }]);
  assert.deepEqual(goiYTuan({ ...so, ngayCoLam: 2 }), [{ ma: 'HOC_IT_NGAY', bien: { ngayCoLam: 2 } }]);
  const viec = { dat: 6, xong: 3 };
  const hayHoan = [{ soLan: 3 }];
  assert.deepEqual(goiYTuan({ ...so, viec, hayHoan }), [
    { ma: 'HOAN_NHIEU', bien: { soLan: 3 } }, { ma: 'DAT_QUA_NHIEU', bien: viec },
  ]);
  const nghi = [{ mon: 'SWP391', daVang: 3, conDuoc: 1 }];
  assert.deepEqual(goiYTuan({ ...so, viec, hayHoan, nghi, ngayCoLam: 3 }), [
    { ma: 'DEU_TAY', bien: { ngayCoLam: 3 } }, { ma: 'SAP_TRAN_NGHI', bien: nghi[0] },
  ]);
});
