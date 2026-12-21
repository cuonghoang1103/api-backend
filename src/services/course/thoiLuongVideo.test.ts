/** npx tsx --test src/services/course/thoiLuongVideo.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { coVideo, giayTin, tongGiayTin } from './thoiLuongVideo.js';

const R2 = 'https://r2.example/bai.mp4';
const YT = 'https://www.youtube.com/watch?v=abc';

it('bài có video mà cột 0 giây vẫn là bài video, không biết dài bao nhiêu', () => {
  const b = { videoUrl: null, videoDurationSeconds: 0, details: { videoUrlVi: R2 } };
  assert.equal(coVideo(b), true);
  assert.equal(giayTin(b), 0);
});
it('bài đọc', () => assert.equal(coVideo({ videoUrl: null, videoDurationSeconds: 0, details: null }), false));
it('video riêng + YouTube, phát video riêng ⇒ số trong cột không tin được (9 phút ghi 12 giờ)', () => {
  assert.equal(giayTin({ videoUrl: R2, videoDurationSeconds: 43200, details: { videoUrlVi: R2, videoUrlYt: YT, defaultVideoTrack: 'VI' } }), 0);
  assert.equal(giayTin({ videoUrl: R2, videoDurationSeconds: 900, details: { videoUrlVi: R2, videoUrlYt: YT, defaultVideoTrack: null } }), 0);
});
it('phát mặc định bằng YouTube ⇒ giữ số', () => {
  assert.equal(giayTin({ videoUrl: YT, videoDurationSeconds: 19304, details: { videoUrlYt: YT, defaultVideoTrack: 'YT' } }), 19304);
  assert.equal(giayTin({ videoUrl: YT, videoDurationSeconds: 600, details: null }), 600);
});
it('tổng chỉ có khi mọi bài video đều biết số', () => {
  const co = { videoUrl: R2, videoDurationSeconds: 600, details: null };
  const doc = { videoUrl: null, videoDurationSeconds: 0, details: null };
  assert.equal(tongGiayTin([co, doc, co]), 1200);
  assert.equal(tongGiayTin([co, { ...co, videoDurationSeconds: 0 }]), 0);
});
