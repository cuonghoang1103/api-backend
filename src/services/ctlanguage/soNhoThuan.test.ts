/**
 * Sổ nhớ trò chơi — phần thuần: `npx tsx --test src/services/ctlanguage/soNhoThuan.test.ts`. Không CSDL.
 * Các VECTƠ ở đây là hợp đồng với web (`tro-choi/khung.ts › ghiTraLoi`) và iOS — đổi luật hộp thì đổi cả ba nơi.
 */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { HOP_CAO_NHAT, KHOANG_HOP_MS, SO_NHO_TOI_DA, chonGhiSoNho, chuanLoSoNho, chuanMucSoNho, khoaDb, tachKhoa, traLoi } from './soNhoThuan.js';

const L = new Date('2026-11-29T00:00:00Z');
const sau = (ms: number) => new Date(L.getTime() + ms).toISOString();

test('traLoi: vectơ hộp Leitner (hợp đồng web ↔ iOS)', () => {
  // Thẻ mới đúng ⇒ hộp 1, hẹn 10 phút.
  assert.deepEqual(traLoi(null, true, L), { h: 1, han: new Date(sau(10 * 60_000)), s: 0 });
  // Đúng liên tiếp: 1 → 2 (1 ngày) → 3 (3 ngày) → 4 (7 ngày) → 5 (16 ngày) → 5 (trần).
  assert.equal(traLoi({ h: 1, s: 0 }, true, L).han.toISOString(), sau(86_400_000));
  assert.equal(traLoi({ h: 2, s: 0 }, true, L).han.toISOString(), sau(3 * 86_400_000));
  assert.equal(traLoi({ h: 3, s: 0 }, true, L).han.toISOString(), sau(7 * 86_400_000));
  assert.deepEqual(traLoi({ h: 4, s: 2 }, true, L), { h: 5, han: new Date(sau(16 * 86_400_000)), s: 2 });
  assert.equal(traLoi({ h: 5, s: 0 }, true, L).h, HOP_CAO_NHAT);
  // Sai ở bất kỳ hộp nào ⇒ hộp 1, 10 phút, s + 1.
  assert.deepEqual(traLoi({ h: 5, s: 1 }, false, L), { h: 1, han: new Date(sau(KHOANG_HOP_MS[1])), s: 2 });
  assert.deepEqual(traLoi(null, false, L), { h: 1, han: new Date(sau(10 * 60_000)), s: 1 });
});

test('chuanMucSoNho: nhận thẻ hợp lệ, chặn khoá/hộp/ngày sai, kéo capNhat tương lai về', () => {
  const ok = chuanMucSoNho({ k: 't:1:（お）名前', h: 2, han: sau(86_400_000), s: 1, capNhat: L.toISOString() }, L);
  assert.ok('capNhat' in ok && ok.h === 2 && ok.k === 't:1:（お）名前');
  assert.ok('ly' in chuanMucSoNho({ k: 'a|b', h: 1, han: sau(0), capNhat: sau(0) }, L));
  assert.ok('ly' in chuanMucSoNho({ k: '', h: 1, han: sau(0), capNhat: sau(0) }, L));
  assert.ok('ly' in chuanMucSoNho({ k: 'x'.repeat(91), h: 1, han: sau(0), capNhat: sau(0) }, L));
  assert.ok('ly' in chuanMucSoNho({ k: 'w:cat', h: 6, han: sau(0), capNhat: sau(0) }, L));
  assert.ok('ly' in chuanMucSoNho({ k: 'w:cat', h: 1.5, han: sau(0), capNhat: sau(0) }, L));
  assert.ok('ly' in chuanMucSoNho({ k: 'w:cat', h: 1, han: 'hôm qua', capNhat: sau(0) }, L));
  const tl = chuanMucSoNho({ k: 'w:cat', h: 1, han: sau(0), capNhat: sau(86_400_000) }, L);
  assert.ok('capNhat' in tl && tl.capNhat.getTime() === L.getTime());
  // s thiếu ⇒ 0.
  const s0 = chuanMucSoNho({ k: 'w:cat', h: 0, han: sau(0), capNhat: sau(0) }, L);
  assert.ok('capNhat' in s0 && s0.s === 0);
});

test('chuanLoSoNho: gộp thẻ trùng trong lô giữ bản mới nhất; không phải mảng ⇒ lỗi', () => {
  const { nhan, loi } = chuanLoSoNho([
    { k: 'w:cat', h: 1, han: sau(0), capNhat: sau(-2000) },
    { k: 'w:cat', h: 3, han: sau(0), capNhat: sau(-1000) },
    { k: 'w:dog', h: 9, han: sau(0), capNhat: sau(0) },
  ], L);
  assert.equal(nhan.length, 1);
  assert.equal(nhan[0]!.h, 3);
  assert.equal(loi.length, 1);
  assert.equal(chuanLoSoNho('x').loi.length, 1);
});

test('chonGhiSoNho: cũ hơn / bằng ⇒ bỏ qua; mới ⇒ ghi; vượt trần chỉ chặn thẻ MỚI', () => {
  const b = (k: string, t: number) => ({ k, h: 1, han: L, s: 0, capNhat: new Date(L.getTime() + t) });
  const co = new Map([['w:a', new Date(L.getTime() + 100)], ['w:b', new Date(L.getTime() + 100)]]);
  const r = chonGhiSoNho([b('w:a', 50), b('w:b', 100), b('w:c', 0)], co, 2);
  assert.deepEqual(r.ghi.map((x) => x.k), ['w:c']);
  assert.equal(r.boQua, 2);
  const day = chonGhiSoNho([b('w:a', 200), b('w:moi', 0)], co, SO_NHO_TOI_DA);
  assert.deepEqual(day.ghi.map((x) => x.k), ['w:a']);
  assert.equal(day.day.length, 1);
});

test('khoá CSDL: <nn>|<k>, tách lại được kể cả khi k có dấu :', () => {
  assert.equal(khoaDb('ja', 't:1:私'), 'ja|t:1:私');
  assert.deepEqual(tachKhoa('ja|t:1:私'), { nn: 'ja', k: 't:1:私' });
});
