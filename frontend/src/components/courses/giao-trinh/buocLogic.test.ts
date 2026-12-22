import test from 'node:test';
import assert from 'node:assert/strict';
import { demKhop, diemGoi, duongNoi, soDaToi, xepNut } from './buocLogic';
import type { BuocRa } from './kieu';

const b = (tu: string, ketQua: 'duoc' | 'hong'): BuocRa => ({ tu, den: 'sv', nhan: 'dev', ketQua, nhanManh: false, dong: '' });
// Mười bước của bài 8.3: máy .88 sai 7 lần rồi vào được.
const BUOC = [b('quen', 'duoc'), ...Array.from({ length: 7 }, () => b('la', 'hong')), b('quen', 'duoc'), b('la', 'duoc')];
const DEM = { nhan: 'Máy .88 sai', tu: 'la', ketQua: 'hong' as const };

test('đếm đúng 7 lần sai sau 10 bước, và không đếm bước chưa tới nơi', () => {
  assert.equal(demKhop(BUOC, 10, DEM), 7);
  assert.equal(soDaToi(8, true), 7);
  assert.equal(demKhop(BUOC, soDaToi(8, true), DEM), 6);
  assert.equal(soDaToi(10, false), 10);
  assert.equal(soDaToi(0, true), 0);
});
test('hai máy bên trái, đích bên phải; gói đi về phía đích', () => {
  const vt = xepNut([{ id: 'quen', ten: '' }, { id: 'la', ten: '' }, { id: 'sv', ten: '', dich: true }]);
  assert.equal(vt.get('sv')!.x, 82);
  assert.ok(diemGoi(BUOC[0], vt, true)!.x > diemGoi(BUOC[0], vt, false)!.x);
  assert.deepEqual(duongNoi(BUOC), [['quen', 'sv'], ['la', 'sv']]);
  assert.equal(diemGoi({ ...BUOC[0], tu: 'lạ' }, vt, true), null);
});
test('bốn nút không có đích ⇒ bốn góc, không trùng chỗ', () => {
  const vt = xepNut(['a', 'b', 'c', 'd'].map((id) => ({ id, ten: '' })));
  assert.equal(new Set([...vt.values()].map((v) => `${v.x},${v.y}`)).size, 4);
});
