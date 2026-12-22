/** npx tsx --test frontend/src/lib/thoiLuongKhoa.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chuTachVideo, chuThieuDo, chuTongVideo, gioPhut, gioThe } from './thoiLuongKhoa';

const T = { giay: 48900, giayVi: 45000, giayEn: 3900, soVideo: 10, soDaDo: 10 };

it('giờ phút, làm tròn theo phút không ra "60 phút"', () => {
  assert.equal(gioPhut(45000, 'vi'), '12\u00a0giờ 30\u00a0phút');
  assert.equal(gioPhut(45000, 'en'), '12\u00a0h 30\u00a0min');
  assert.equal(gioPhut(7199, 'vi'), '2\u00a0giờ');
  assert.equal(gioPhut(300, 'vi'), '5\u00a0phút');
  assert.equal(gioPhut(59, 'vi'), '');
  assert.equal(gioPhut(undefined, 'vi'), '');
});
it('tổng đủ thì nói thẳng, còn thiếu thì "hơn"', () => {
  assert.equal(chuTongVideo(T, 'vi'), '13\u00a0giờ 35\u00a0phút video');
  assert.equal(chuTongVideo({ ...T, soDaDo: 9 }, 'vi'), 'hơn 13\u00a0giờ 35\u00a0phút video');
  assert.equal(chuTongVideo({ ...T, soDaDo: 9 }, 'en'), 'over 13\u00a0h 35\u00a0min of video');
  assert.equal(chuTongVideo({ ...T, giay: 0, soDaDo: 0 }, 'vi'), '');
  assert.equal(chuTongVideo(null, 'vi'), '');
});
it('ghi tách Việt / Anh chỉ khi có cả hai', () => {
  assert.equal(chuTachVideo(T, 'vi'), 'Bài giảng 12\u00a0giờ 30\u00a0phút · Video tiếng Anh 1\u00a0giờ 5\u00a0phút');
  assert.equal(chuTachVideo({ ...T, giayEn: 0 }, 'vi'), '');
});
it('dòng cho quản trị + thẻ khoá', () => {
  assert.equal(chuThieuDo({ ...T, soDaDo: 9 }, 'vi'), 'Đã đo 9/10 video');
  assert.equal(chuThieuDo(T, 'vi'), '');
  assert.equal(gioThe('12,5 giờ', true, 'vi'), 'hơn 12,5 giờ');
  assert.equal(gioThe('12,5 giờ', undefined, 'vi'), '12,5 giờ');
  assert.equal(gioThe('', true, 'vi'), '');
});
