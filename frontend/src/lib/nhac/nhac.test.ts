import assert from 'node:assert/strict';
import { beforeEach, it } from 'node:test';
import { heSoDeuAm, mucNoiBai } from './deuAm';
import { doanTen } from './khoMay';
import { docViTri, nhoViTri, tronViTri } from './viTri';
import { chiaLrc, ganNhip, thanhLrc } from './lrc';

const kho = new Map<string, string>();
(globalThis as any).window = globalThis;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => void kho.set(k, v) } });
beforeEach(() => kho.clear());

it('đều âm: bài to bị hạ về −14, bài nhỏ nâng nhưng đỉnh không quá −1 dB', () => {
  const db = (x: number) => 20 * Math.log10(x);
  assert.ok(Math.abs(db(heSoDeuAm({ lufs: -8, dinhDb: 0.2 })) + 6) < 0.01);
  assert.ok(Math.abs(db(heSoDeuAm({ lufs: -20, dinhDb: -3 })) - 2) < 0.01, 'đỉnh −3 chỉ cho nâng 2 dB');
  assert.equal(heSoDeuAm({}), 1);
  assert.equal(heSoDeuAm({ lufs: null }), 1);
});
it('nối bài cân công suất ở mọi điểm', () => {
  for (const p of [0, 0.25, 0.5, 0.9, 1]) { const { cu, moi } = mucNoiBai(p); assert.ok(Math.abs(cu * cu + moi * moi - 1) < 1e-9); }
  assert.equal(mucNoiBai(0).moi, 0);
});
it('MUS-01: vị trí của bài này không sang bài khác; sắp hết bài thì quên', () => {
  nhoViTri('7', 24, 200);
  assert.equal(docViTri('7'), 24);
  assert.equal(docViTri('154'), 0);
  nhoViTri('7', 195, 200); assert.equal(docViTri('7'), 0);
  nhoViTri('8', 3, 200); assert.equal(docViTri('8'), 0);
});
it('trộn vị trí từ tài khoản không đè chỗ vừa nghe ở máy này', () => {
  nhoViTri('1', 50, 300);
  tronViTri({ 1: 10, 2: 77 });
  assert.equal(docViTri('1'), 50); assert.equal(docViTri('2'), 77);
});
it('đoán tên từ tên tệp', () => {
  assert.deepEqual(doanTen('03. Chopin - Nocturne_Op9.mp3'), { caSi: 'Chopin', ten: 'Nocturne Op9' });
  assert.deepEqual(doanTen('mưa đêm.flac'), { ten: 'mưa đêm', caSi: 'Tệp của bạn' });
});
it('LRC: nhiều mốc một dòng, phần nghìn, offset; ghi ra đọc lại như cũ', () => {
  const { dong } = chiaLrc('[ti:x]\n[offset:+500]\n[00:10.50][01:00.123]điệp khúc\n[00:05]mở đầu');
  assert.deepEqual(dong, [{ t: 4.5, text: 'mở đầu' }, { t: 10, text: 'điệp khúc' }, { t: 59.62, text: 'điệp khúc' }]);
  assert.deepEqual(chiaLrc(thanhLrc(dong)).dong, dong);
  assert.deepEqual(chiaLrc('a\n\nb').thuong, ['a', 'b']);
});
it('gõ nhịp: gắn giờ dần, lùi một dòng thì bỏ mốc dòng đó và các dòng sau', () => {
  let s = ganNhip(ganNhip(['a', 'b', 'c'].map((text) => ({ text, t: null })), 0, 1.23), 1, 2.5);
  assert.deepEqual(s.map((x) => x.t), [1.23, 2.5, null]);
  s = ganNhip(s, 1, null);
  assert.deepEqual(s.map((x) => x.t), [1.23, null, null]);
});
