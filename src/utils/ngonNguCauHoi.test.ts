import assert from 'node:assert/strict';
import test from 'node:test';
import { traLoiTiengAnh } from '../services/courseTutor.service.js';
import { laKhoaNgoaiNgu, ngonNguCauHoi } from './ngonNguCauHoi.js';

test('nhận tiếng của câu hỏi', () => {
  const vi = ['Bài này học gì?', 'useEffect chạy khi nào vậy', 'giai thich giup em cau 3 voi', 'Câu "What is the output?" nghĩa là sao?',
    'Redis khác Memcached ở đâu theo bài?', 'cleanup function trong useEffect hook dùng sao', 'Giảng `the is are` này'];
  const en = ['Which column type should I use for money? Short answer please.', 'explain this code', 'What does "nguyên tử" mean here?',
    'Why use a Fragment instead of a wrapper div?', 'how does useEffect work'];
  const khong = ['TTL?', '```js\nconst a = 1\n```', 'useState', '', 'これは何ですか', 'React.memo vs useMemo'];
  for (const c of vi) assert.equal(ngonNguCauHoi(c), 'vi', c);
  for (const c of en) assert.equal(ngonNguCauHoi(c), 'en', c);
  for (const c of khong) assert.equal(ngonNguCauHoi(c), null, c);
});

test('chọn tiếng trả lời: nút > câu hỏi > ngôn ngữ web > tiếng Việt; khoá ngoại ngữ giữ luật cũ', () => {
  assert.equal(traLoiTiengAnh({ question: 'Bài này học gì?', english: true }), true);
  assert.equal(traLoiTiengAnh({ question: 'What is this lesson about?', ngonNguWeb: 'vi' }), true);
  assert.equal(traLoiTiengAnh({ question: 'Bài này học gì?', ngonNguWeb: 'en' }), false);
  assert.equal(traLoiTiengAnh({ question: 'TTL?', ngonNguWeb: 'en' }), true);
  for (const cacheKey of ['slide:ABC:3', 'pgt@0-60']) {
    assert.equal(traLoiTiengAnh({ question: 'Giảng kỹ slide 3 của bộ ABC', cacheKey, ngonNguWeb: 'en' }), true, 'câu do nút gửi thì theo ngôn ngữ trang');
    assert.equal(traLoiTiengAnh({ question: 'Giảng kỹ slide 3 của bộ ABC', cacheKey, ngonNguWeb: 'vi' }), false);
    assert.equal(traLoiTiengAnh({ question: 'x', cacheKey, ngonNguWeb: 'en' }, true), false, 'khoá ngoại ngữ giữ luật cũ');
  }
  assert.equal(traLoiTiengAnh({ question: 'TTL?' }), false);
  assert.equal(traLoiTiengAnh({ question: 'What does this sentence mean?' }, true), false);
  assert.equal(laKhoaNgoaiNgu('JPD113', null) && laKhoaNgoaiNgu('ENW492c', null) && laKhoaNgoaiNgu(null, 'tieng-anh-ky-thuat-di-lam'), true);
  assert.equal(laKhoaNgoaiNgu('FER202', 'front-end-web-development-with-react') || laKhoaNgoaiNgu(null, 'redis') || laKhoaNgoaiNgu('CSI106', null), false);
});

test('câu dài bất thường không làm đứng tiến trình (REDOSNGONNGU2312)', () => {
  for (const xau of ['a' + '.'.repeat(300_000) + 'b', 'a' + "'".repeat(300_000) + '_', '`'.repeat(300_000), '<'.repeat(300_000), '"'.repeat(300_000)]) {
    const t = performance.now(); ngonNguCauHoi(xau); const ms = performance.now() - t;
    assert.ok(ms < 200, `${JSON.stringify(xau.slice(0, 3))}: ${ms.toFixed(0)} ms`);
  }
  assert.equal(ngonNguCauHoi('What is the difference between these two...'), 'en');
  assert.equal(ngonNguCauHoi("giải thích cho mình câu này nhé..."), 'vi');
});
