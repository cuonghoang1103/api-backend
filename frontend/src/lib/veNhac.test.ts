import assert from 'node:assert/strict';
import { it } from 'node:test';
import { boVe, giayPhaiCho, datVeChoTest, laLinkPhat, linkCoVe, veConHan } from './veNhac';

const L = 'https://api.cuongthai.com/api/v1/music/stream/154';
it('ghép vé: thay vé cũ, không đụng link khác', () => {
  datVeChoTest({ ma: 'a.b.n.c', het: Date.now() + 600_000 });
  assert.equal(linkCoVe(L), `${L}?ve=a.b.n.c`);
  assert.equal(linkCoVe(`${L}?ve=cu.cu.n.x`), `${L}?ve=a.b.n.c`);
  for (const u of ['https://www.youtube.com/watch?v=aaaaaaaaaaa', 'blob:https://x/1', 'https://api.cuongthai.com/api/v1/songs/3/phat?ve=x']) assert.equal(linkCoVe(u), u);
});
it('vé sắp hết trong 5 giây coi như không có', () => {
  datVeChoTest({ ma: 'x', het: Date.now() + 3000 });
  assert.equal(veConHan(), null);
  assert.equal(linkCoVe(L), L);
});
it('nhận link phát, gỡ vé', () => {
  assert.equal(laLinkPhat(L), true);
  assert.equal(laLinkPhat('https://media.cuongthai.com/audio/x.mp3'), false);
  assert.equal(boVe(`${L}?ve=1&x=2`), `${L}?x=2`);
});

it('giayPhaiCho: chỉ 429 mới phải chờ, đọc đúng số giây, không bao giờ ném lỗi', async () => {
  const tra = (status: number, h: Record<string, string> = {}) => (async () => new Response('x', { status, headers: h })) as unknown as typeof fetch;
  assert.equal(await giayPhaiCho('/a', tra(429, { 'retry-after': '84' })), 84);
  assert.equal(await giayPhaiCho('/a', tra(429, { 'retry-after': '99999' })), 900);
  assert.equal(await giayPhaiCho('/a', tra(429)), 60);
  for (const m of [200, 206, 401, 404, 502]) assert.equal(await giayPhaiCho('/a', tra(m, { 'retry-after': '84' }).bind(null)), 0);
  assert.equal(await giayPhaiCho('/a', (async () => { throw new Error('mất mạng'); }) as unknown as typeof fetch), 0);
});
