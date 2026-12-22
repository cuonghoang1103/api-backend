/** npx tsx --test src/services/course/thoiLuongVideo.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chiThamKhao, coVideo, giayTiengAnh, giayTin, tongThoiLuong } from './thoiLuongVideo.js';

const R2 = 'https://r2.example/bai.mp4';
const EX = 'https://r2.example/ex.mp4';
const YT = 'https://www.youtube.com/watch?v=abc';

it('bài đọc', () => {
  assert.equal(coVideo({ videoUrl: null, details: null }), false);
  assert.equal(chiThamKhao({ videoUrl: null, details: null }), false);
});
it('bài giảng Việt + tiếng Anh tự quay ⇒ cộng cả hai; YouTube kèm theo không tính', () => {
  const b = { videoUrl: R2, details: { videoUrlVi: R2, videoUrlEn: EX, videoUrlYt: YT, videoViSeconds: 600, videoEnSeconds: 60 } };
  assert.equal(giayTin(b), 660);
  assert.equal(giayTiengAnh(b), 60);
  assert.equal(chiThamKhao(b), false);
});
it('chỉ YouTube ⇒ có video, là video tham khảo, 0 giây', () => {
  const b = { videoUrl: YT, details: { videoUrlYt: YT, videoUrl: YT } };
  assert.deepEqual([coVideo(b), chiThamKhao(b), giayTin(b)], [true, true, 0]);
  assert.deepEqual(tongThoiLuong([b]), { giay: 0, giayVi: 0, giayEn: 0, soVideo: 0, soDaDo: 0 });
});
it('số trong cột cũ của bài (người xem ghi, 12 giờ của YouTube) không bao giờ lọt vào', () => {
  const b = { videoUrl: R2, videoDurationSeconds: 43200, details: { videoUrlVi: R2, videoUrlYt: YT, videoViSeconds: null } };
  assert.equal(giayTin(b), 0);
  assert.deepEqual(tongThoiLuong([b]), { giay: 0, giayVi: 0, giayEn: 0, soVideo: 1, soDaDo: 0 });
});
it('bài đời cũ chỉ có videoUrl ⇒ bài giảng Việt; videoUrl chép từ bản tiếng Anh ⇒ không đếm hai lần', () => {
  assert.equal(giayTin({ videoUrl: R2, details: { videoUrl: R2, videoViSeconds: 90 } }), 90);
  const chiEx = { videoUrl: EX, details: { videoUrl: EX, videoUrlEn: EX, videoEnSeconds: 80 } };
  assert.deepEqual(tongThoiLuong([chiEx]), { giay: 80, giayVi: 0, giayEn: 80, soVideo: 1, soDaDo: 1 });
});
it('một tệp gắn nhiều bài chỉ tính một lần; bài chưa đo làm soDaDo < soVideo chứ không xoá tổng', () => {
  const a = { videoUrl: null, details: { videoUrlVi: R2, videoViSeconds: 600 } };
  const c = { videoUrl: null, details: { videoUrlVi: 'https://r2.example/moi.mp4', videoViSeconds: null } };
  assert.deepEqual(tongThoiLuong([a, a, c]), { giay: 600, giayVi: 600, giayEn: 0, soVideo: 2, soDaDo: 1 });
});
