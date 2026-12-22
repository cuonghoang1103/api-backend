import assert from 'node:assert/strict';
import { it } from 'node:test';
import { linkChoPhong } from './listen-together.js';

it('phòng nghe chung: bỏ vé của người gửi, không chuyền khoá kho', () => {
  assert.equal(linkChoPhong('https://api.cuongthai.com/api/v1/music/stream/9?ve=1.2.n.x'), 'https://api.cuongthai.com/api/v1/music/stream/9');
  assert.equal(linkChoPhong('/api/v1/music/stream/9'), '/api/v1/music/stream/9');
  assert.equal(linkChoPhong('https://www.youtube.com/watch?v=aaaaaaaaaaa'), 'https://www.youtube.com/watch?v=aaaaaaaaaaa');
  for (const x of ['audio/songs/u1/a.mp3', 'https://media.cuongthai.com/audio/songs/a.mp3', 'javascript:alert(1)', null, '']) assert.equal(linkChoPhong(x), null);
});
