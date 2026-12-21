import { describe, expect, it } from 'vitest';
import { cauDoi, daNapCauMoi, datNhap, ghepNhap, layNhap, luuNhap, ngheNhap, soChuaLuu, type CauSua } from './phuDeChuaLuu';

const c = (a: number, chu: string, moi = chu): CauSua => ({ a, b: a + 2, chu, moi });

describe('phuDeChuaLuu — câu phụ đề sửa chưa lưu', () => {
  it('cauDoi bỏ qua khoảng trắng hai đầu', () => {
    expect(cauDoi([c(0, 'a'), c(2, 'b', ' b '), c(4, 'x', 'y')]).map((x) => x.moi)).toEqual(['y']);
  });

  it('ghép bản nháp theo mốc + chữ đã lưu; câu đã đổi trên đĩa thì bỏ nháp', () => {
    const nhap = [c(0, 'một', 'MỘT'), c(2, 'hai', 'HAI')];
    const doc = [c(0.01, 'một'), c(2, 'hai đã sửa nơi khác'), c(4, 'ba')];
    expect(ghepNhap(doc, nhap).map((x) => x.moi)).toEqual(['MỘT', 'hai đã sửa nơi khác', 'ba']);
  });

  it('kho đếm theo mục, báo người nghe; không có câu đổi ⇒ xoá nháp', () => {
    let n = 0;
    const bo = ngheNhap(() => { n += 1; });
    datNhap('m1', [c(0, 'a', 'b'), c(2, 'c')]);
    expect(soChuaLuu('m1')).toBe(1);
    expect(soChuaLuu('m2')).toBe(0);
    datNhap('m1', [c(0, 'a'), c(2, 'c')]);
    expect(layNhap('m1')).toBeNull();
    expect(n).toBe(2);
    bo();
  });

  it('luuNhap gửi đúng câu đổi (mốc giữa câu); lỗi ⇒ giữ nháp; xong ⇒ xoá nháp', async () => {
    datNhap('m3', [c(10, 'cũ', 'mới'), c(12, 'giữ')]);
    const goi: unknown[] = [];
    const hong = await luuNhap('m3', async (sua) => { goi.push(sua); return { loi: 'hỏng' }; });
    expect(hong).toEqual({ ok: false, loi: 'hỏng', so: 1 });
    expect(soChuaLuu('m3')).toBe(1);
    const r = await luuNhap('m3', async (sua) => { goi.push(sua); return {}; });
    expect(r).toEqual({ ok: true, so: 1 });
    expect(goi[1]).toEqual([{ t: 11, chu: 'mới' }]);
    expect(soChuaLuu('m3')).toBe(0);
  });
});

describe('daNapCauMoi — "Lưu rồi xuất" chỉ xuất khi phụ đề đã nạp lại đủ câu mới', () => {
  const cho = [{ a: 15.95, chu: 'KIEM THU' }];
  it('danh sách rỗng (trình dựng vừa xoá để đọc lại) ⇒ CHƯA', () => {
    expect(daNapCauMoi([], cho)).toBe(false);
  });
  it('còn câu cũ ⇒ chưa; có câu mới cùng mốc (±0,05 s) ⇒ rồi', () => {
    expect(daNapCauMoi([{ batDau: 15.95, chu: 'Hôm nay là…' }], cho)).toBe(false);
    expect(daNapCauMoi([{ batDau: 9.6, chu: 'x' }, { batDau: 15.96, chu: ' KIEM THU ' }], cho)).toBe(true);
    expect(daNapCauMoi([{ batDau: 16.2, chu: 'KIEM THU' }], cho)).toBe(false);
  });
});
