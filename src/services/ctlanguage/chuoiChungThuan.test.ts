/**
 * Chuỗi ngày học CHUNG (web · desktop · iOS): hợp mọi nguồn thành một chuỗi.
 *   npx tsx --test src/services/ctlanguage/chuoiChungThuan.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ngayHopLe, ngayVN, tinhChuoi, type NgayCo } from './chuoiChungThuan.js';

const HOM_NAY = '2026-11-29';

test('học trên web hôm qua + iPad hôm kia + web hôm nay ⇒ một chuỗi 3 ngày', () => {
  const ds: NgayCo[] = [
    { day: '2026-11-27', nguon: 'soTu' }, // iPad (sổ tay)
    { day: '2026-11-28', nguon: 'khoa', viec: 4 }, // web sách học
    { day: '2026-11-29', nguon: 'khoa' },
  ];
  const c = tinhChuoi(ds, HOM_NAY);
  assert.equal(c.chuoi, 3);
  assert.equal(c.daHocHomNay, true);
  assert.equal(c.tongNgay, 3);
  assert.equal(c.ngay.length, 14);
  assert.equal(c.ngay[13].day, HOM_NAY);
  assert.deepEqual(c.ngay[12], { day: '2026-11-28', viec: 4, nguon: ['khoa'] });
});

test('hôm nay chưa học ⇒ chuỗi vẫn giữ tới hôm qua (chưa mất cho tới hết ngày)', () => {
  const c = tinhChuoi([{ day: '2026-11-27', nguon: 'thi' }, { day: '2026-11-28', nguon: 'hoatDong' }], HOM_NAY);
  assert.equal(c.chuoi, 2);
  assert.equal(c.daHocHomNay, false);
});

test('đứt một ngày ⇒ chuỗi tính lại, kỷ lục giữ chuỗi dài nhất', () => {
  const c = tinhChuoi([
    { day: '2026-11-01', nguon: 'khoa' }, { day: '2026-11-02', nguon: 'khoa' }, { day: '2026-11-03', nguon: 'soTu' },
    { day: '2026-11-04', nguon: 'onThe' }, { day: '2026-11-28', nguon: 'thiMay' }, { day: '2026-11-29', nguon: 'soTu' },
  ], HOM_NAY);
  assert.equal(c.chuoi, 2);
  assert.equal(c.kyLuc, 4);
});

test('cùng một ngày ở nhiều nguồn: đếm MỘT ngày, cộng việc, liệt kê nguồn theo thứ tự cố định', () => {
  const c = tinhChuoi([
    { day: HOM_NAY, nguon: 'soTu' }, { day: HOM_NAY, nguon: 'khoa', viec: 2 }, { day: HOM_NAY, nguon: 'soTu' },
  ], HOM_NAY);
  assert.equal(c.tongNgay, 1);
  assert.equal(c.ngay[13].viec, 4);
  assert.deepEqual(c.ngay[13].nguon, ['khoa', 'soTu']);
});

test('ngày lỗi khuôn / không tồn tại / ở tương lai xa bị bỏ qua', () => {
  const c = tinhChuoi([
    { day: '2026-11-31', nguon: 'soTu' }, { day: 'hom-nay', nguon: 'soTu' }, { day: '2026-12-05', nguon: 'soTu' },
    { day: '2026-11-29', nguon: 'soTu' },
  ], HOM_NAY);
  assert.equal(c.tongNgay, 1);
  assert.equal(c.chuoi, 1);
  assert.equal(ngayHopLe('2026-11-30', HOM_NAY), true); // máy đi trước VN vài giờ
  assert.equal(ngayHopLe('2026-12-01', HOM_NAY), false);
});

test('không có ngày nào ⇒ 0, khuôn vẫn đủ 14 ô', () => {
  const c = tinhChuoi([], HOM_NAY);
  assert.deepEqual([c.chuoi, c.kyLuc, c.tongNgay, c.daHocHomNay], [0, 0, 0, false]);
  assert.equal(c.ngay.length, 14);
  assert.ok(c.ngay.every((n) => n.viec === 0 && n.nguon.length === 0));
});

test('ngayVN theo giờ Việt Nam: 23:30 UTC đã là ngày hôm sau', () => {
  assert.equal(ngayVN(new Date('2026-11-28T17:30:00Z')), '2026-11-29');
  assert.equal(ngayVN(new Date('2026-11-28T16:59:00Z')), '2026-11-28');
});
