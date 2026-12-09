/**
 * Kiểm "Đề thi 50 câu" (deThiThuan.ts) + dữ liệu đề Bài 1–2 (dekiru/bai/deThiB12.ts).
 *   npm run dekiru:dethi:test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error — Node chạy thẳng tệp .ts (strip-types) nên phải ghi đuôi .ts; tsc của Next không cho.
import { cham, chonDapAn, diem10, ghiNop, hetGio, khoaTrung, loiNhacNop, luuDang, taoLuot, tiepTuc } from './deThiThuan.ts';
// @ts-expect-error — như trên.
import { DE_THI } from '../../../app/language/[code]/dekiru/bai/deThiB12.ts';

import type { CauDeThi as Cau } from '../types';
const q = (chuDe: string, dung = 0): Cau => ({ chuDe, de: `${chuDe}?`, chon: ['a', 'b', 'c', 'd'], dung, giaiThich: '…', nguon: 'sinh' });

test('dữ liệu: Bài 1 và 2 đủ 5 đề × 50 câu, đáp án trong khoảng, không trùng câu giữa các đề', () => {
  const de = DE_THI as Record<number, Cau[][]>;
  assert.deepEqual(Object.keys(de).map(Number), [1, 2]);
  for (const [n, ds] of Object.entries(de)) {
    assert.equal(ds.length, 5, `Bài ${n}`);
    const thay = new Set<string>();
    for (const d of ds) {
      assert.equal(d.length, 50);
      for (const c of d) {
        assert.ok(c.chon.length >= 2 && c.chon.length <= 4, c.de);
        assert.ok(c.dung >= 0 && c.dung < c.chon.length, c.de);
        assert.equal(new Set(c.chon).size, c.chon.length, c.de);
        assert.ok(['socrative', 'luyen', 'sinh', 'tay'].includes(c.nguon));
        const k = khoaTrung(c);
        assert.ok(!thay.has(k), `trùng: ${c.de}`);
        thay.add(k);
      }
    }
  }
  // Câu đề thật trên lớp được rải vào các đề Bài 1.
  assert.ok(de[1].every((d) => d.some((c) => c.nguon === 'socrative')));
});

test('chấm: điểm /10, chủ đề yếu lên đầu, câu bỏ trống tính sai', () => {
  let l = taoLuot('1-0', 'Bài 1 · Đề 1', [q('A'), q('A'), q('B', 1), q('C', 2)], 'thi', 25);
  l = chonDapAn(l, 0); // A đúng
  l = { ...chonDapAn({ ...l, cur: 1 }, 3) }; // A sai
  l = chonDapAn({ ...l, cur: 2 }, 1); // B đúng
  // câu 4 bỏ trống
  const kq = cham(l);
  assert.equal(kq.dung, 2);
  assert.equal(kq.diem, 5);
  assert.deepEqual(kq.theoChuDe.map((x) => `${x.chuDe}${x.dung}/${x.tong}`), ['C0/1', 'A1/2', 'B1/1']);
  assert.deepEqual(kq.sai.map((s) => [s.i, s.chon]), [[1, 3], [3, null]]);
  assert.equal(diem10(26, 50), 5.2);
  assert.equal(diem10(37, 50), 7.4);
  assert.match(loiNhacNop(l), /Còn 1 câu chưa làm/);
});

test('luyện: đã chọn thì khoá; thi thật: đổi được đáp án', () => {
  const qs = [q('A'), q('B')];
  const lu = chonDapAn(chonDapAn(taoLuot(null, 'x', qs, 'luyen', 0), 2), 0);
  assert.equal(lu.ans[0], 2);
  const th = chonDapAn(chonDapAn(taoLuot(null, 'x', qs, 'thi', 0), 2), 0);
  assert.equal(th.ans[0], 0);
  assert.equal(chonDapAn(th, 9), th, 'lựa chọn ngoài khoảng bị bỏ');
});

test('hết giờ, lưu dở, điểm cao nhất', () => {
  const qs = [q('A'), q('B')];
  const l = taoLuot('2-3', 'Bài 2 · Đề 4', qs, 'thi', 15);
  assert.equal(hetGio({ ...l, daDung: 899 }), false);
  assert.equal(hetGio({ ...l, daDung: 900 }), true);
  assert.equal(hetGio({ ...taoLuot('2-3', 'x', qs, 'thi', 0), daDung: 99999 }), false, 'không giới hạn');

  let kho = { best: {}, dang: {}, lich: [] } as Parameters<typeof luuDang>[0];
  kho = luuDang(kho, { ...chonDapAn(l, 0), cur: 1, daDung: 42 });
  const tt = tiepTuc(kho.dang['2-3'], qs);
  assert.ok(tt);
  assert.equal(tt.cur, 1);
  assert.equal(tt.ans[0], 0);
  assert.equal(tt.daDung, 42);
  assert.equal(tiepTuc(kho.dang['2-3'], [q('A')]), null, 'đề đổi số câu ⇒ bỏ bài dở');

  kho = ghiNop(kho, tt, cham(tt), 1);
  assert.equal(kho.best['2-3'], 1);
  assert.equal(kho.dang['2-3'], undefined);
  kho = ghiNop(kho, taoLuot('2-3', 'x', qs, 'thi', 0), cham(taoLuot('2-3', 'x', qs, 'thi', 0)), 2);
  assert.equal(kho.best['2-3'], 1, 'giữ điểm cao nhất');
  assert.equal(kho.lich.length, 2);
  const le = taoLuot(null, 'câu sai', qs, 'thi', 0);
  assert.equal(ghiNop(kho, le, cham(le)), kho, 'lượt câu sai không ghi');
});
