/**
 * Kiểm "Đề thi 50 câu" (deThiThuan.ts) + dữ liệu đề Bài 1–2 (dekiru/bai/deThiB12.ts) + đề thi thử khuôn cô
 * (dekiru/bai/thiThuKhuonCo113.ts — nghe 2 lượt, chấm trọng số, 10/12/2026).
 *   npm run dekiru:dethi:test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error — Node chạy thẳng tệp .ts (strip-types) nên phải ghi đuôi .ts; tsc của Next không cho.
import { SO_LAN_NGHE, cham, chonDapAn, conLuotNghe, diem10, ghiNghe, ghiNop, hetGio, khoaTrung, loiNhacNop, luuDang, tachNghe, taoLuot, tiepTuc, tongDiem } from './deThiThuan.ts';
// @ts-expect-error — như trên.
import { DE_THI } from '../../../app/language/[code]/dekiru/bai/deThiB12.ts';
// @ts-expect-error — như trên.
import { DE_THI as DE_THI_310 } from '../../../app/language/[code]/dekiru/bai/deThiB310.ts';
// @ts-expect-error — như trên.
import { DE_KHUON_CO } from '../../../app/language/[code]/dekiru/bai/thiThuKhuonCo113.ts';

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
        assert.ok(['luyen', 'sinh', 'tay'].includes(c.nguon), `nguồn lạ: ${c.nguon}`);
        const k = khoaTrung(c);
        assert.ok(!thay.has(k), `trùng: ${c.de}`);
        thay.add(k);
      }
    }
  }
});

test('bản quyền: không còn câu chép đề của cô (nguon socrative) ở phần công khai', () => {
  for (const kho of [DE_THI, DE_THI_310] as Record<number, Cau[][]>[]) {
    for (const ds of Object.values(kho)) for (const d of ds) for (const c of d) assert.notEqual(c.nguon as string, 'socrative', c.de);
  }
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

test('chấm trọng số: đọc hiểu 3 điểm, điểm /10 theo điểm, bảng theo phần', () => {
  const qs: Cau[] = [
    { ...q('Nghe', 0), phan: 'Nghe', nghe: 'いちばん。\n女：こんにちは。' },
    { ...q('MC', 1), phan: 'Trắc nghiệm' },
    { ...q('MC', 2), phan: 'Trắc nghiệm' },
    { ...q('ĐH', 3), phan: 'Đọc hiểu', diem: 3, doan: 'ほんです。' },
  ];
  assert.equal(tongDiem(qs), 6);
  let l = taoLuot('khuon-3-0', 'x', qs, 'thi', 65);
  l = chonDapAn(l, 0); // nghe đúng
  l = chonDapAn({ ...l, cur: 1 }, 0); // MC sai
  l = chonDapAn({ ...l, cur: 3 }, 3); // đọc hiểu đúng
  const kq = cham(l);
  assert.equal(kq.dung, 2);
  assert.equal(kq.tong, 4);
  assert.equal(kq.diemDat, 4);
  assert.equal(kq.diemToi, 6);
  assert.equal(kq.diem, 6.7, '4/6 điểm ⇒ 6,7 (theo số câu sẽ là 5)');
  assert.deepEqual(kq.theoPhan.map((p) => `${p.phan}:${p.diemDat}/${p.diemToi}:${p.dung}/${p.tong}`), ['Nghe:1/1:1/1', 'Trắc nghiệm:0/2:0/2', 'Đọc hiểu:3/3:1/1']);
  // đề cũ không có diem/phan ⇒ y như trước
  const cu = cham(chonDapAn(taoLuot('1-0', 'x', [q('A'), q('B', 1)], 'thi', 25), 0));
  assert.equal(cu.diemDat, cu.dung);
  assert.equal(cu.diemToi, cu.tong);
  assert.deepEqual(cu.theoPhan, []);
  // điểm cao nhất + lịch sử lưu theo ĐIỂM
  const kho = ghiNop({ best: {}, dang: {}, lich: [] }, l, kq, 7);
  assert.equal(kho.best['khuon-3-0'], 4);
  assert.deepEqual([kho.lich[0].d, kho.lich[0].n], [4, 6]);
});

test('nghe: Thi tối đa 2 lần/câu (lưu cả khi làm dở), Luyện không giới hạn, câu không có lời nghe ⇒ 0', () => {
  const qs: Cau[] = [{ ...q('Nghe'), nghe: 'いちばん。\n男：はい。' }, q('MC')];
  let l = taoLuot('khuon-3-1', 'x', qs, 'thi', 65);
  assert.equal(conLuotNghe(l, 0), SO_LAN_NGHE);
  assert.equal(conLuotNghe(l, 1), 0);
  l = ghiNghe(ghiNghe(l, 0), 0);
  assert.equal(conLuotNghe(l, 0), 0);
  assert.equal(ghiNghe(l, 0), l, 'hết lượt ⇒ không ghi thêm');
  // tải lại trang giữa chừng: số lần đã nghe giữ nguyên
  const kho = luuDang({ best: {}, dang: {}, lich: [] }, l);
  const tt = tiepTuc(kho.dang['khuon-3-1'], qs);
  assert.ok(tt);
  assert.equal(conLuotNghe(tt, 0), 0);
  // bài dở cũ chưa có `nghe` ⇒ coi như chưa nghe
  const { nghe: _n, ...cu } = kho.dang['khuon-3-1'];
  assert.equal(conLuotNghe(tiepTuc(cu, qs)!, 0), SO_LAN_NGHE);
  const lu = ghiNghe(ghiNghe(ghiNghe(taoLuot(null, 'x', qs, 'luyen', 0), 0), 0), 0);
  assert.equal(conLuotNghe(lu, 0), Infinity);
  assert.deepEqual(tachNghe('いちばん。\n女：なんさいですか。\n 男: はたちです。 '), [
    { vai: 'dan', text: 'いちばん。' }, { vai: 'nu', text: 'なんさいですか。' }, { vai: 'nam', text: 'はたちです。' },
  ]);
});

test('dữ liệu đề thi thử khuôn cô: 2 đề × (12 nghe + 42 MC + 4 đọc hiểu 3đ), không trùng câu', () => {
  const ds = DE_KHUON_CO as Cau[][];
  assert.equal(ds.length, 2);
  const thay = new Set<string>();
  for (const d of ds) {
    const theo = (p: string) => d.filter((c) => c.phan === p);
    assert.equal(theo('Nghe').length, 12);
    assert.equal(theo('Trắc nghiệm').length, 42);
    assert.equal(theo('Đọc hiểu').length, 4);
    assert.equal(d.length, 58);
    assert.ok(theo('Nghe').every((c) => c.nghe && tachNghe(c.nghe).length >= 2 && !c.diem));
    assert.ok(theo('Trắc nghiệm').every((c) => !c.nghe && !c.doan && !c.diem));
    assert.ok(theo('Đọc hiểu').every((c) => c.doan && c.diem === 3));
    assert.equal(tongDiem(d), 66);
    // đáp án đúng rải đều: không vị trí nào chiếm quá nửa
    const vt = [0, 1, 2, 3].map((k) => d.filter((c) => c.dung === k).length);
    assert.ok(Math.max(...vt) <= d.length / 2, `đáp án dồn một chỗ: ${vt}`);
    for (const c of d) {
      assert.equal(c.nguon, 'tay');
      assert.ok(c.chon.length >= 3 && c.chon.length <= 4, c.de);
      assert.ok(c.dung >= 0 && c.dung < c.chon.length, c.de);
      assert.equal(new Set(c.chon).size, c.chon.length, c.de);
      assert.ok(c.giaiThich.length > 10, c.de);
      const k = `${c.doan ?? ''}|${c.nghe ?? ''}|${khoaTrung(c)}`;
      assert.ok(!thay.has(k), `trùng: ${c.de}`);
      thay.add(k);
    }
  }
});
