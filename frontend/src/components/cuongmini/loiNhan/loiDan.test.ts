/** npx tsx --test frontend/src/components/cuongmini/loiNhan/loiDan.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loiMoKhoa, loiXongPhan, tenGon } from './loiDan';

const P = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, title: `Phần ${id}`, minutes: i ? 10 + i : undefined }));
const xong = (id: string, done: string[], cacPhan = P, buoiSau: string | null = 'Ngày 2') => loiXongPhan({ cacPhan, id, done, buoi: 'Ngày 1', buoiSau });

test('mở khoá: nói đúng bài kế tiếp; học hết thì rủ ôn', () => {
  assert.deepEqual(loiMoKhoa(P[1], 'Ngày 1'), ['Hôm nay học: Ngày 1, Phần b, khoảng 11 phút.', 'Today: Ngày 1, Phần b, about 11 min.']);
  assert.equal(loiMoKhoa(P[0], '')[0], 'Hôm nay học: Phần a.'); assert.match(loiMoKhoa(null, '')[0], /học hết khoá/);
});
test('xong một phần: chỉ phần chưa học kế sau, hết phía sau thì quay lại phần đã bỏ', () => {
  assert.equal(xong('a', []).keo?.[0], 'Tiếp theo: Phần b, khoảng 11 phút.'); assert.equal(xong('a', ['b']).keo?.[0].startsWith('Tiếp theo: Phần c'), true);
  assert.equal(xong('e', ['b', 'c', 'd']).keo?.[0], 'Tiếp theo: Phần a.');
});
test('nửa buổi thì rủ nghỉ đúng một lần, buổi ngắn thì không', () => {
  assert.deepEqual([xong('a', []), xong('b', ['a']), xong('c', ['a', 'b']), xong('d', ['a', 'b', 'c'])].map((x) => x.nghi), [false, false, true, false]);
  assert.match(xong('c', ['a', 'b']).keo![0], /còn 2 phần\. Tiếp theo: Phần d/); assert.equal(xong('b', ['a'], P.slice(0, 3)).nghi, false);
});
test('trọn buổi thì mừng to và báo buổi sau; buổi cuối khoá có lời riêng', () => {
  const r = xong('e', ['a', 'b', 'c', 'd']); assert.equal(r.viec, 'xongChuong'); assert.equal(r.keo?.[0], 'Xong trọn Ngày 1. Lần tới: Ngày 2.'); assert.match(xong('e', ['a', 'b', 'c', 'd'], P, null).keo![0], /buổi cuối/);
});
test('bài đứng ngoài buổi (mở đầu, tra cứu) thì không chỉ phần kế', () => { assert.deepEqual(xong('la', []), { viec: 'xong', nghi: false, keo: undefined }); });
test('tên bài: bỏ dấu soạn thảo, dài thì cắt ở ranh giới từ', () => {
  assert.equal(tenGon('Học **chữ** {漢字|かんじ}'), 'Học chữ 漢字'); const d = tenGon('Gặp lần đầu: chào, giới thiệu, hỏi thăm · Tự giới thiệu 30 giây và hỏi lại người ta'); assert.ok(d.length <= 56 && d.endsWith('…') && !/[·,:\s]…$/.test(d), d);
});
