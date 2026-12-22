import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { cauQuaNhanh, giayPhaiCho, laLoiTam, laTranChung, thuLaiNeuTam } from './loiTam';
import { gopLuotGoi, quenLuotGoi } from './gopLuotGoi';

test('lỗi mạng / 429 / 5xx là tạm; 404 / 403 thì không', () => {
  assert.equal(laLoiTam({ code: 'ERR_NETWORK' }), true);
  for (const status of [408, 429, 500, 503]) assert.equal(laLoiTam({ response: { status } }), true);
  for (const status of [400, 401, 403, 404]) assert.equal(laLoiTam({ response: { status } }), false);
  assert.equal(laLoiTam(null), false);
});
test('Retry-After: số giây, ngày HTTP, thân JSON, thiếu', () => {
  const loi = (headers: object, data = {}) => ({ response: { status: 429, headers, data } });
  assert.equal(giayPhaiCho(loi({ 'retry-after': '37' })), 37);
  assert.equal(giayPhaiCho(loi({}, { retryAfter: 12 })), 12);
  const now = Date.parse('2026-12-22T00:00:00Z');
  assert.equal(giayPhaiCho(loi({ 'retry-after': 'Tue, 22 Dec 2026 00:01:00 GMT' }), now), 60);
  assert.equal(giayPhaiCho(loi({})), null);
  assert.equal(giayPhaiCho({ response: { status: 500, headers: { 'retry-after': '5' } } }), null);
});
test('câu hai ngôn ngữ', () => {
  assert.equal(cauQuaNhanh(37, true), 'Bạn thao tác hơi nhanh, thử lại sau 37 giây.');
  assert.equal(cauQuaNhanh(1, false), "You're going a little fast. Try again in 1 second.");
  assert.match(cauQuaNhanh(872, true), /15 phút/);
});
test('chỉ trần chung mới hiện thông báo chung; 4xx không thử lại', () => {
  assert.equal(laTranChung({ response: { status: 429, data: { code: 'RATE_LIMIT_EXCEEDED' } } }), true);
  assert.equal(laTranChung({ response: { status: 429, data: { code: 'WORK_AI_TOKEN_CAP' } } }), false);
  const f = thuLaiNeuTam(2);
  assert.equal(f(0, { response: { status: 429 } }), false);
  assert.equal(f(0, { response: { status: 503 } }), true);
  assert.equal(f(2, { response: { status: 503 } }), false);
});

test('gộp lượt gọi trùng, ghi xong thì đọc mới, lỗi không bị nhớ', async () => {
  (globalThis as { window?: unknown }).window ??= {};
  let gio = 0;
  const dem: string[] = [];
  let hong = false;
  const api = axios.create({
    adapter: async (config) => {
      dem.push(`${config.method} ${config.url}`);
      if (hong) throw new Error('mang');
      return { data: { n: dem.length }, status: 200, statusText: 'OK', headers: {}, config };
    },
  });
  gopLuotGoi(api, () => gio);
  await Promise.all([1, 2, 3, 4].map(() => api.get('/users/me/preferences')));
  await api.get('/users/me/preferences');
  assert.equal(dem.length, 1);
  await api.patch('/users/me/preferences', { theme: 'dark' });
  await api.get('/users/me/preferences');
  assert.equal(dem.length, 3);
  gio += 60_001;
  await api.get('/users/me/preferences');
  assert.equal(dem.length, 4);
  quenLuotGoi('/users/me');
  await api.get('/users/me/preferences');
  assert.equal(dem.length, 5);
  // Chuông của site + hộp CT Work: cùng danh sách thì chung một lượt; tin mới tới (quên bản nhớ) thì đọc lại.
  dem.length = 0;
  await Promise.all([1, 2].flatMap(() => [api.get('/social/notifications/unread-count'), api.get('/social/notifications', { params: { limit: 20 } })]));
  assert.equal(dem.length, 2);
  quenLuotGoi('/social/notifications');
  await api.get('/social/notifications', { params: { limit: 20 } });
  assert.equal(dem.length, 3);
  // Khác tham số ⇒ khác lượt; đường ngoài bảng ⇒ không đụng.
  dem.length = 0;
  await Promise.all([api.get('/messages/threads', { params: { scope: 'personal' } }), api.get('/messages/threads', { params: { scope: 'support' } }), api.get('/x'), api.get('/x')]);
  assert.equal(dem.length, 4);
  hong = true; dem.length = 0;
  await assert.rejects(api.get('/messages/online'));
  hong = false;
  await api.get('/messages/online');
  assert.equal(dem.length, 2);
});
