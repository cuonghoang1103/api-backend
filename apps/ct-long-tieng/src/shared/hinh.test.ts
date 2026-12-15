import { describe, expect, it } from 'vitest';
import { duAnMoi, chuanHoaLop, type LopHinh } from './duAn';
import { catDuong, diemTuyetDoi, doDai, duongHinh, hopTuDiem } from './hinh';
import { apDung } from './lenh';
import { coKhoaBienHinh, giaTriLop, khoangDong } from './hoatHinh';

const d0 = duAnMoi(100);

describe('lớp hình J4', () => {
  it('hộp từ điểm ↔ điểm tuyệt đối khớp nhau; đường ngang vẫn có hộp', () => {
    const h = hopTuDiem([[0.6, 0.5], [0.9, 0.2]]);
    expect(h).toMatchObject({ x: 0.75, y: 0.35 });
    expect(diemTuyetDoi(h).flat().map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0.6, 0.5, 0.9, 0.2]);
    const ngang = hopTuDiem([[0.1, 0.5], [0.4, 0.5]]);
    expect(ngang.cao).toBeGreaterThan(0);
    expect(diemTuyetDoi(ngang)[1][1]).toBeCloseTo(0.5, 9);
  });
  it('đường mọi kiểu: elip kín ~ chu vi, sao đủ đỉnh, tự do cong đi qua điểm', () => {
    const base = { day: 0, bo: 0 };
    const tron = duongHinh({ ...base, kieu: 'tron' }, 200, 200, 1);
    expect(tron.kin).toBe(true);
    expect(doDai(tron)).toBeCloseTo(Math.PI * 200, -1);
    expect(duongHinh({ ...base, kieu: 'sao', soCanh: 5, trong: 0.4 }, 100, 100, 1).diem).toHaveLength(10);
    expect(duongHinh({ ...base, kieu: 'da-giac', soCanh: 3 }, 100, 100, 1).diem).toHaveLength(3);
    const td = duongHinh({ ...base, kieu: 'tu-do', cong: true, diem: [[-0.5, 0], [0, -0.5], [0.5, 0]] }, 100, 100, 1);
    expect(td.diem.length).toBeGreaterThan(20);
    expect(td.diem.some((p) => Math.abs(p[0]) < 1e-6 && Math.abs(p[1] + 50) < 1e-6)).toBe(true);
  });
  it('trim path: nửa đường dài đúng một nửa; trọn giữ nguyên; rỗng ⇒ null', () => {
    const d = duongHinh({ day: 0, bo: 0, kieu: 'duong', diem: [[-0.5, 0], [0.5, 0]] }, 100, 10, 1);
    expect(doDai(catDuong(d, 0, 0.5)!)).toBeCloseTo(50, 6);
    expect(catDuong(d, 0, 1)).toBe(d);
    expect(catDuong(d, 0.3, 0.3)).toBeNull();
    const tron = duongHinh({ day: 0, bo: 0, kieu: 'tron' }, 100, 100, 1);
    expect(doDai(catDuong(tron, 0.25, 0.75)!)).toBeCloseTo(doDai(tron) / 2, 0);
  });
  it('chuẩn hoá: kiểu mới + trường mới được giữ; điểm rác bị bỏ', () => {
    const l = chuanHoaLop({ loai: 'hinh', kieu: 'duong', diem: [[0, 0], ['x', 1], [0.5, NaN], [0.4, 0.2]], muiDau: true, netDut: 12, veDan: { tu: 0, den: 0.5 } }, 0) as LopHinh;
    expect(l.kieu).toBe('duong');
    expect(l.diem).toEqual([[0, 0], [0.4, 0.2]]);
    expect(l).toMatchObject({ muiDau: true, netDut: 12, veDan: { tu: 0, den: 0.5 } });
    expect((chuanHoaLop({ loai: 'hinh', kieu: 'sao', soCanh: 99 }, 0) as LopHinh).soCanh).toBe(24);
    expect((chuanHoaLop({ loai: 'hinh', kieu: 'la' }, 0) as LopHinh).kieu).toBe('khung');
  });
  it('lệnh themHinh tu/den ⇒ đường đúng chỗ; veDanHinh khung hoá veDen mà KHÔNG khung hoá vị trí', () => {
    const r = apDung(d0, { loai: 'themHinh', kieu: 'duong', batDau: 3, ketThuc: 7, tu: [0.6, 0.5], den: [0.88, 0.15], thuocTinh: { muiDau: true, mauVien: '#ffd400', day: 10 } });
    expect(r.loi).toBeUndefined();
    const l = r.duAn.lop[0] as LopHinh;
    expect(diemTuyetDoi(l).map((p) => p.map((v) => Math.round(v * 100) / 100))).toEqual([[0.6, 0.5], [0.88, 0.15]]);
    const v = apDung(r.duAn, { loai: 'veDanHinh', id: l.id, batDau: 3, dai: 0.6 });
    const l2 = v.duAn.lop[0] as LopHinh;
    expect(l2.khoa).toHaveLength(2);
    expect(coKhoaBienHinh(l2)).toBe(false);
    expect(giaTriLop(l2, 3).veDen).toBe(0);
    expect(giaTriLop(l2, 3.3).veDen).toBeCloseTo(0.5, 6);
    expect(giaTriLop(l2, 5).veDen).toBe(1);
    expect(khoangDong(l2)).toEqual([[3, 3.6]]);
    // Sửa vị trí lớp vẫn dời cả lớp (khoá vẽ dần không giữ x).
    const d3 = apDung(v.duAn, { loai: 'suaLop', id: l.id, thayDoi: { x: 0.3 } }).duAn;
    expect(giaTriLop(d3.lop[0], 4).x).toBe(0.3);
    // datKhoa thêm khoá ở giữa: giữ veDen đang hiện, không thêm x.
    const d4 = apDung(v.duAn, { loai: 'datKhoa', id: l.id, t: 3.3, thayDoi: { day: 20 } }).duAn.lop[0];
    expect(d4.khoa!.find((k) => Math.abs(k.t - 0.3) < 1e-6)).toMatchObject({ veDen: expect.closeTo(0.5, 5), day: 20 });
    expect(coKhoaBienHinh(d4)).toBe(false);
    expect(apDung(v.duAn, { loai: 'veDanHinh', id: l.id, bo: true }).duAn.lop[0].khoa).toBeUndefined();
  });
  it('datBieuThuc: nhận / báo lỗi / bỏ', () => {
    const r = apDung(d0, { loai: 'themHinh', kieu: 'tron', batDau: 0 });
    const id = r.idMoi!;
    expect(apDung(r.duAn, { loai: 'datBieuThuc', id, thuocTinh: 'xoay', bieuThuc: 'sin(time*3)*10' }).duAn.lop[0].bieuThuc).toEqual({ xoay: 'sin(time*3)*10' });
    expect(apDung(r.duAn, { loai: 'datBieuThuc', id, thuocTinh: 'xoay', bieuThuc: 'sin(' }).loi).toMatch(/Biểu thức lỗi/);
    expect(apDung(r.duAn, { loai: 'datBieuThuc', id, thuocTinh: 'x', bieuThuc: 'lop("khong").x' }).loi).toMatch(/không có/);
    expect(apDung(r.duAn, { loai: 'datBieuThuc', id, thuocTinh: 'nau' as never, bieuThuc: '1' }).loi).toBeTruthy();
    const co = apDung(r.duAn, { loai: 'datBieuThuc', id, thuocTinh: 'x', bieuThuc: 'wiggle(2, 0.02)' }).duAn;
    expect(apDung(co, { loai: 'datBieuThuc', id, thuocTinh: 'x', bieuThuc: null }).duAn.lop[0].bieuThuc).toBeUndefined();
  });
});
