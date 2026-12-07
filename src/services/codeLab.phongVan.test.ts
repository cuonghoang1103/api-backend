/**
 * Phần thuần của khu "Luyện phỏng vấn" — không cần CSDL.
 *   npx tsx --test src/services/codeLab.phongVan.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { batDauLich, chonBaiNgay, congNgay, ngayVN, tiLeDat, tinhChuoi } from './codeLab.phongVan.js';

describe('ngayVN', () => {
  it('17:00 UTC đã là ngày hôm sau ở VN', () => {
    assert.equal(ngayVN(new Date('2026-12-07T16:59:59Z')), '2026-12-07');
    assert.equal(ngayVN(new Date('2026-12-07T17:00:00Z')), '2026-12-08');
  });
});

describe('congNgay', () => {
  it('qua tháng, qua năm, năm nhuận', () => {
    assert.equal(congNgay('2026-12-31', 1), '2027-01-01');
    assert.equal(congNgay('2028-03-01', -1), '2028-02-29');
    assert.equal(congNgay('2026-12-07', -7), '2026-11-30');
  });
});

describe('chonBaiNgay', () => {
  it('tất định và không phụ thuộc thứ tự ids', () => {
    const a = chonBaiNgay('2026-12-07', [5, 3, 9, 1, 7]);
    const b = chonBaiNgay('2026-12-07', [9, 7, 5, 3, 1]);
    assert.equal(a, b);
    assert.ok([1, 3, 5, 7, 9].includes(a!));
  });
  it('rỗng ⇒ null; một đề ⇒ đề đó', () => {
    assert.equal(chonBaiNgay('2026-12-07', []), null);
    assert.equal(chonBaiNgay('2026-12-07', [42]), 42);
  });
  it('400 ngày rải ra nhiều đề khác nhau, ít khi trùng ngày liền trước', () => {
    const ids = Array.from({ length: 74 }, (_, i) => i + 1);
    const ngay = Array.from({ length: 400 }, (_, i) => chonBaiNgay(congNgay('2026-01-01', i), ids));
    assert.ok(new Set(ngay).size > 50, `chỉ ${new Set(ngay).size} đề khác nhau`);
    const trungLien = ngay.filter((x, i) => i > 0 && x === ngay[i - 1]).length;
    assert.ok(trungLien <= 2, `${trungLien} lần trùng ngày liền trước`);
  });
});

describe('tinhChuoi', () => {
  it('hôm nay chưa nộp ⇒ chuỗi tính tới hôm qua, chưa đứt', () => {
    const r = tinhChuoi(['2026-12-04', '2026-12-05', '2026-12-06'], '2026-12-07');
    assert.deepEqual(r, { hienTai: 3, daiNhat: 3, homNayXong: false });
  });
  it('hôm nay đã đạt ⇒ cộng cả hôm nay', () => {
    const r = tinhChuoi(['2026-12-06', '2026-12-07'], '2026-12-07');
    assert.deepEqual(r, { hienTai: 2, daiNhat: 2, homNayXong: true });
  });
  it('đứt từ hôm kia ⇒ 0, nhưng nhớ chuỗi dài nhất', () => {
    const r = tinhChuoi(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-05'], '2026-12-07');
    assert.equal(r.hienTai, 0);
    assert.equal(r.daiNhat, 4);
  });
  it('rỗng', () => {
    assert.deepEqual(tinhChuoi([], '2026-12-07'), { hienTai: 0, daiNhat: 0, homNayXong: false });
  });
});

describe('batDauLich', () => {
  it('luôn là thứ Hai, cách hôm nay 11 tuần + phần tuần hiện tại', () => {
    // 2026-12-07 là thứ Hai
    assert.equal(batDauLich('2026-12-07'), '2026-09-21');
    // 2026-12-13 là Chủ nhật ⇒ thứ Hai tuần này 12-07
    assert.equal(batDauLich('2026-12-13'), '2026-09-21');
    assert.equal(new Date(`${batDauLich('2026-12-10')}T00:00:00Z`).getUTCDay(), 1);
  });
});

describe('tiLeDat', () => {
  it('làm tròn 1 chữ số; 0 lượt ⇒ null', () => {
    assert.equal(tiLeDat(1, 3), 33.3);
    assert.equal(tiLeDat(0, 0), null);
    assert.equal(tiLeDat(2, 2), 100);
  });
});
