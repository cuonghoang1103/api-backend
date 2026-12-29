import assert from 'node:assert/strict';
import test from 'node:test';
import { canhBao, gopKho, maCuaBai, xetBai } from './phu-de-seed.lib.mjs';

const YT = 'https://www.youtube.com/watch?v=abcdef12345', MP4 = 'https://media.cuongthai.com/videos/bai-giang/x/01-aa.mp4';
const cue = (...s) => s.map((en, t) => ({ t, en })), dong = (id, ...s) => ({ lessonId: id, cues: cue(...s), soCau: s.length, soTu: s.length });

test('bài đã có video lồng tiếng riêng vẫn lấy được mã YouTube ở bản phụ', () => {
  assert.equal(maCuaBai({ videoUrl: MP4, details: { videoUrlYt: YT } }), 'abcdef12345');
  assert.equal(maCuaBai({ videoUrl: YT, details: null }), 'abcdef12345');
  assert.equal(maCuaBai({ videoUrl: MP4, details: { videoUrlYt: null } }), null);
});

test('mỗi bài một bản: lớp sau thắng, bản dịch chỉ gán ở lớp cuối và khi khớp số câu', () => {
  const kho = gopKho([[dong(1, 'a b'), dong(2, 'x')], [dong(1, 'A.', 'B.')]], new Map([[1, ['Á.', 'Bê.']], [2, ['ích']]]));
  assert.deepEqual(kho.get(1).cues, cue('A.', 'B.')); assert.deepEqual(kho.get(1).dichVi, ['Á.', 'Bê.']);
  assert.equal(kho.get(2).dichVi, undefined);
  assert.equal(gopKho([[dong(1, 'A.', 'B.')]], new Map([[1, ['lệch']]])).get(1).dichVi, undefined);
});

test('chỉ ghi khi thật sự khác; bài đổi video thì không gán phụ đề của video cũ', () => {
  const moi = { ...dong(1, 'A.'), dichVi: ['Á.'] }, bai = { videoUrl: MP4, details: { videoUrlYt: YT } };
  const cu = { videoId: 'abcdef12345', cues: [{ en: 'A.', t: 0 }], soCau: 1, soTu: 1, dichVi: ['Á.'] };
  assert.equal(xetBai(moi, bai, cu), 'giong');
  assert.equal(xetBai({ ...moi, dichVi: undefined }, bai, cu), 'giong', 'kho chưa có bản dịch thì giữ bản dịch đang có');
  assert.equal(xetBai({ ...moi, cues: cue('Sửa.') }, bai, cu), 'sua');
  assert.equal(xetBai(moi, bai, null), 'them');
  assert.equal(xetBai(moi, bai, { ...cu, videoId: 'khac-video' }), 'lechVideo');
  assert.equal(xetBai(moi, undefined, null), 'khongCoBai');
  assert.equal(xetBai(moi, { videoUrl: MP4, details: null }, cu), 'khongCoMa');
});

test('cảnh báo theo bài: số thật ngày 29/12 không báo động oan, chạy nhầm database thì báo', () => {
  const so = { them: 0, sua: 0, giong: 2147, khongCoBai: 37, khongCoMa: 0, lechVideo: 0 };
  assert.deepEqual(canhBao(so), []);
  assert.equal(canhBao({ ...so, giong: 121, khongCoBai: 2063 }).length, 1);
  assert.equal(canhBao({ ...so, giong: 274, khongCoMa: 1873 }).length, 1, 'đúng lỗi cũ: 1.873 bài bị bỏ qua thì phải báo');
});
