/**
 * Link YouTube dán vào ô tìm nhạc (08/12/2026) — bản web và bản máy chủ phải đọc link GIỐNG HỆT nhau:
 * web hiện "Video trong link" mà máy chủ lại tìm theo chữ thì ra bài khác hẳn.
 * Chạy: npx tsx --test frontend/src/lib/linkYouTube.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layIdVideoYouTube, layIdPlaylistYouTube, phanLoaiTruyVan, maVideoCuaBai } from './linkYouTube';
import {
  layIdVideoYouTube as videoMayChu,
  layIdPlaylistYouTube as playlistMayChu,
} from '../../../src/utils/linkYouTube';

const LINK: Array<[string, string | null, string | null]> = [
  ['https://www.youtube.com/watch?v=knW7-x7Y7RE', 'knW7-x7Y7RE', null],
  ['https://youtube.com/watch?v=knW7-x7Y7RE&list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG&index=3', 'knW7-x7Y7RE', null],
  ['https://youtu.be/knW7-x7Y7RE?si=AbCdEf', 'knW7-x7Y7RE', null],
  ['youtu.be/knW7-x7Y7RE', 'knW7-x7Y7RE', null],
  ['https://m.youtube.com/watch?v=knW7-x7Y7RE&t=42s', 'knW7-x7Y7RE', null],
  ['https://music.youtube.com/watch?v=knW7-x7Y7RE&feature=share', 'knW7-x7Y7RE', null],
  ['https://www.youtube.com/shorts/knW7-x7Y7RE', 'knW7-x7Y7RE', null],
  ['https://www.youtube.com/live/knW7-x7Y7RE?feature=shared', 'knW7-x7Y7RE', null],
  ['https://www.youtube.com/embed/knW7-x7Y7RE', 'knW7-x7Y7RE', null],
  ['  https://youtu.be/knW7-x7Y7RE  ', 'knW7-x7Y7RE', null],
  ['https://www.youtube.com/playlist?list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG', null, 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG'],
  ['https://music.youtube.com/playlist?list=OLAK5uy_kXyz1234567890abcdef', null, 'OLAK5uy_kXyz1234567890abcdef'],
  ['https://www.youtube.com/playlist?list=RDknW7-x7Y7RE', null, null], // mix tự sinh — API không mở được
  ['https://www.youtube.com/playlist?list=WL', null, null],
  ['https://www.youtube.com/watch?v=short', null, null],
  ['https://www.youtube.com/@sontungmtp', null, null],
  ['https://evil.com/watch?v=knW7-x7Y7RE', null, null],
  ['https://youtube.com.evil.com/watch?v=knW7-x7Y7RE', null, null],
  ['sơn tùng lạc trôi', null, null],
  ['lac troi', null, null],
  ['', null, null],
];

describe('linkYouTube', () => {
  it('web và máy chủ đọc link giống hệt nhau', () => {
    for (const [q] of LINK) {
      assert.equal(layIdVideoYouTube(q), videoMayChu(q), `video: ${q}`);
      assert.equal(layIdPlaylistYouTube(q), playlistMayChu(q), `playlist: ${q}`);
    }
  });

  it('lấy đúng mã video / mã danh sách', () => {
    for (const [q, video, list] of LINK) {
      assert.equal(layIdVideoYouTube(q), video, `video: ${q}`);
      assert.equal(layIdPlaylistYouTube(q), list, `playlist: ${q}`);
    }
  });

  it('phân loại ô tìm', () => {
    assert.deepEqual(phanLoaiTruyVan('https://youtu.be/knW7-x7Y7RE'), { loai: 'video', videoId: 'knW7-x7Y7RE' });
    assert.deepEqual(
      phanLoaiTruyVan('https://www.youtube.com/playlist?list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG'),
      { loai: 'playlist', listId: 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG' },
    );
    assert.deepEqual(phanLoaiTruyVan('https://open.spotify.com/track/abc'), { loai: 'link-khac' });
    assert.deepEqual(phanLoaiTruyVan('https://www.youtube.com/@sontungmtp'), { loai: 'link-khac' });
    assert.deepEqual(phanLoaiTruyVan('lạc trôi'), { loai: 'chu' });
  });

  it('nhận bài trong thư viện theo mã video (kể cả bài đã rút về R2)', () => {
    assert.equal(maVideoCuaBai({ audioUrl: 'https://www.youtube.com/watch?v=knW7-x7Y7RE' }), 'knW7-x7Y7RE');
    assert.equal(
      maVideoCuaBai({ audioUrl: 'https://media.cuongthai.com/audio/songs/u1/a.mp3', publicId: 'https://youtu.be/knW7-x7Y7RE' }),
      'knW7-x7Y7RE',
    );
    assert.equal(maVideoCuaBai({ audioUrl: 'https://media.cuongthai.com/audio/songs/u1/a.mp3', publicId: null }), null);
  });
});
