import { describe, expect, it } from 'vitest';
import { gomCum, lenhPhuDeDong, tuTrenTimeline } from './phuDeDong';
import { MAU_DU_AN } from './mauDuAn';
import { chuDeHomNay, thongKe } from './thuThach';
import { apDung } from './lenh';
import { duAnMoi } from './duAn';

describe('phụ đề động', () => {
  const tu = [{ a: 0, b: 0.3, w: ' Xin' }, { a: 0.3, b: 0.6, w: ' chào,' }, { a: 0.7, b: 1, w: ' hôm' }, { a: 1, b: 1.2, w: ' nay' }, { a: 3, b: 3.3, w: ' học' }];
  it('đặt từ theo clip (bỏ phần bị cắt, dồn giây dựng)', () => {
    const ra = tuTrenTimeline([{ id: 'c1', nguon: '', a: 0.65, b: 5, amLuong: 1, tat: false }], () => tu);
    expect(ra.map((x) => x.w)).toEqual(['hôm', 'nay', 'học']);
    expect(ra[0].a).toBeCloseTo(0.05);
  });
  it('gom cụm ngắt ở dấu phẩy + khoảng nghỉ', () => {
    expect(gomCum(tu.map((x) => ({ ...x, w: x.w.trim() }))).map((c) => c.length)).toEqual([2, 2, 1]);
  });
  it('lệnh tạo lớp chữ động áp được', () => {
    let d = duAnMoi(5);
    for (const l of lenhPhuDeDong(tu.map((x) => ({ ...x, w: x.w.trim() })), 'karaoke')) d = apDung(d, l, 5).duAn;
    expect(d.lop).toHaveLength(3);
    const l0 = d.lop[0];
    expect(l0.loai === 'chu' && l0.chuDong?.kieu).toBe('karaoke');
    expect(l0.loai === 'chu' && l0.chuDong?.tu).toEqual([0, 0.3]);
  });
});

describe('mẫu dự án + thử thách', () => {
  it('mọi mẫu áp sạch', () => {
    for (const [k, m] of Object.entries(MAU_DU_AN)) {
      let d = duAnMoi(20);
      for (const l of m.lenh) { const r = apDung(d, l, 20); expect(r.loi, `${k} ${l.loai}`).toBeUndefined(); d = r.duAn; }
    }
  });
  it('chủ đề theo ngày ổn định + thống kê', () => {
    const d = new Date('2026-12-15T10:00:00');
    expect(chuDeHomNay(d)).toEqual(chuDeHomNay(new Date('2026-12-15T22:00:00')));
    const t = thongKe(['2026-12-13', '2026-12-14', '2026-12-15', '2026-11-02'], {}, d);
    expect(t).toMatchObject({ tuanNay: 2, thangNay: 3, tong: 4, ngayDaiNhat: 3 });
  });
});
