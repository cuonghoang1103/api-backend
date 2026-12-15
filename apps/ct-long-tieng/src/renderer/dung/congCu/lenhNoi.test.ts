import { describe, expect, it } from 'vitest';
import { duAnMoi } from '../../../shared/duAn';
import { lichSuMoi, thucHienLenh, type Lenh } from '../../../shared/lenh';
import { datLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from '../troLyCongCu';
import { chuanHoaThoiGianThamSo, khoangXoaDai, kieuChuyenTuChu } from './lenhNoi';

/** 3 clip: [0,30) [30,65) [65,123] + nhạc nền 0–123 (như dự án mẫu của bộ kiểm M1). */
function nguCanh(t = 0) {
  const nhac = { id: 'n1', kieu: 'nhac', tep: 'x.mp3', khoId: 'k', batDau: 0, ketThuc: 123, a: 0, lapLai: false, amLuong: 0.3, moVao: 0, moRa: 0 };
  let ls = lichSuMoi({
    ...duAnMoi(),
    chuoi: [
      { id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false },
      { id: 'c2', nguon: '', a: 33, b: 68, amLuong: 1, tat: false },
      { id: 'c3', nguon: '', a: 72, b: 130, amLuong: 1, tat: false },
    ],
    amPhu: [nhac],
  } as never);
  const n: NguCanhTroLy = {
    mucId: `m-${Math.random()}`,
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 10, gop ?? null, 1000); ls = r.ls; return r.kq; },
    cauVi: [{ batDau: 23, ketThuc: 32, chu: 'câu giữa' }],
    kho: [],
    t,
    tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls };
}
const tong = (n: NguCanhTroLy) => n.duAn.chuoi.reduce((s, c) => s + (c.b - c.a), 0);

describe('xoa_doan', () => {
  it('xoá giữa ≤ 10 s: đóng khoảng trống, nhạc nền liền (a giữ 0, co lại)', async () => {
    const { n } = nguCanh();
    const r = await xuLyCongCuTroLy('xoa_doan', { doan: 'cắt và xoá đoạn 23s đến 32s' }, n);
    expect(r.loi).toBeUndefined();
    expect(tong(n)).toBeCloseTo(123 - 9, 3);
    const nh = n.duAn.amPhu.filter((x) => x.kieu === 'nhac');
    expect(nh[0].batDau).toBe(0);
    expect(nh.reduce((s, x) => s + (x.ketThuc - x.batDau), 0)).toBeCloseTo(114, 1);
  });
  it('xoá > 10 s cần xác nhận ở LƯỢT SAU; mã sai/cùng lượt bị từ chối', async () => {
    const { n } = nguCanh();
    datLuotGop('luot:ai-1');
    const r1 = await xuLyCongCuTroLy('xoa_doan', { tu: '1:00', den: '1:30' }, n);
    const k1 = r1.ketQua as { canXacNhan: boolean; ma: string; khoang: string };
    expect(k1.canXacNhan).toBe(true);
    expect(k1.khoang).toBe('01:00–01:30');
    expect(tong(n)).toBeCloseTo(123, 3);
    expect((await xuLyCongCuTroLy('xoa_doan', { tu: '1:00', den: '1:30', xacNhan: k1.ma }, n)).loi).toMatch(/CHƯA trả lời/);
    expect((await xuLyCongCuTroLy('xoa_doan', { tu: '1:00', den: '1:30', xacNhan: 'ZZZZ' }, n)).loi).toMatch(/không có/);
    datLuotGop('luot:ai-2');
    const r2 = await xuLyCongCuTroLy('xoa_doan', { tu: 60, den: '1p30', xacNhan: k1.ma }, n);
    expect(r2.loi).toBeUndefined();
    expect(tong(n)).toBeCloseTo(93, 3);
    datLuotGop(null);
  });
  it('thuc_hien_lenh xoaClip dài cũng phải xác nhận; mốc chữ được đổi sang giây', async () => {
    const { n } = nguCanh();
    datLuotGop('luot:ai-3');
    const r = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'xoaClip', id: 'c2' } }, n);
    expect((r.ketQua as { canXacNhan?: boolean }).canXacNhan).toBe(true);
    expect(n.duAn.chuoi).toHaveLength(3);
    const r2 = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'catTai', t: '0:45' } }, n);
    expect(r2.loi).toBeUndefined();
    expect(n.duAn.chuoi).toHaveLength(4);
    expect((await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'catTai', t: 'chỗ kia' } }, n)).loi).toMatch(/Không hiểu mốc/);
    datLuotGop(null);
  });
});

describe('chuyen_canh', () => {
  it('đặt ở 1:05, "đó" = chỗ vừa đặt, tatCa zoom nhanh, bỏ hết', async () => {
    const { n } = nguCanh(10);
    datLuotGop('luot:ai-4');
    expect((await xuLyCongCuTroLy('chuyen_canh', { luc: '1:05', kieu: 'zoom' }, n)).loi).toBeUndefined();
    expect(n.duAn.chuoi[2].chuyen?.kieu).toBe('zoom');
    expect((await xuLyCongCuTroLy('chuyen_canh', { kieu: 'whip' }, n)).loi).toBeUndefined();
    expect(n.duAn.chuoi[2].chuyen?.kieu).toBe('whip-trai');
    await xuLyCongCuTroLy('chuyen_canh', { tatCa: true, kieu: 'zoom nhanh' }, n);
    expect(n.duAn.chuoi.slice(1).every((c) => c.chuyen?.kieu === 'zoom' && c.chuyen.dai <= 0.35)).toBe(true);
    await xuLyCongCuTroLy('chuyen_canh', { tatCa: true, kieu: 'bỏ' }, n);
    expect(n.duAn.chuoi.every((c) => !c.chuyen)).toBe(true);
    expect((await xuLyCongCuTroLy('chuyen_canh', { luc: '0:50', kieu: 'mo' }, n)).loi).toMatch(/Không có chỗ cắt/);
    datLuotGop(null);
  });
  it('bí danh kiểu', () => {
    expect(kieuChuyenTuChu('whip phải')).toBe('whip-phai');
    expect(kieuChuyenTuChu('mờ dần')).toBe('mo');
    expect(kieuChuyenTuChu('cắt thẳng')).toBeNull();
    expect(kieuChuyenTuChu('xfade:circleopen')).toBe('xfade:circleopen');
    expect(kieuChuyenTuChu('abcxyz')).toBeUndefined();
  });
});

describe('datPhuDe ghi phẳng', () => {
  it('{loai:"datPhuDe", bat:false} và {co: 60} áp dụng; doc_du_an trả đủ kiểu phụ đề', async () => {
    const { n } = nguCanh();
    n.thucHien({ loai: 'datPhuDe', thayDoi: { bat: true, co: 46 } });
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'datPhuDe', co: 60 } }, n);
    expect(n.duAn.phuDe.co).toBe(60);
    expect(((await xuLyCongCuTroLy('doc_du_an', {}, n)).ketQua as { phuDe: { co: number } }).phuDe.co).toBe(60);
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'datPhuDe', bat: false } }, n);
    expect(n.duAn.phuDe.bat).toBe(false);
  });
});

describe('cat_theo_nhip + tiện ích', () => {
  it('chưa có nhịp ⇒ lỗi; có nhịp ⇒ cắt mỗi 2 nhịp', async () => {
    const { n } = nguCanh();
    expect((await xuLyCongCuTroLy('cat_theo_nhip', { moiN: 2 }, n)).loi).toMatch(/bat_nhip/);
    const beat = Array.from({ length: 20 }, (_x, i) => 1 + i * 0.5);
    n.thucHien({ loai: 'datMocNhip', beat, downbeat: beat.filter((_x, i) => i % 4 === 0) });
    const r = await xuLyCongCuTroLy('cat_theo_nhip', { moiN: 2, den: 10 }, n);
    expect(r.loi).toBeUndefined();
    expect(n.duAn.chuoi.length).toBeGreaterThanOrEqual(3 + 9);
  });
  it('khoangXoaDai / chuanHoaThoiGianThamSo', () => {
    const { n } = nguCanh();
    expect(khoangXoaDai([{ loai: 'catBoDoan', a: 10, b: 15 } as Lenh], n.duAn)).toBeNull();
    expect(khoangXoaDai([{ loai: 'catDauCuoi', cuoi: 60 } as Lenh], n.duAn)).toEqual({ a: 60, b: 123 });
    expect(chuanHoaThoiGianThamSo('them_tu_kho', { tim: 'cười', batDau: '0:45' })).toEqual({ o: { tim: 'cười', batDau: 45 } });
    expect(chuanHoaThoiGianThamSo('xoa_theo_loi', { tu: 'máy ảo' })).toEqual({ o: { tu: 'máy ảo' } });
    // themChu ghi phẳng + màu bằng tên ⇒ gom vào kieu.
    const r = chuanHoaThoiGianThamSo('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'Docker', batDau: '0:05', mau: 'vàng', y: 0.5 } });
    expect(r).toEqual({ o: { lenh: { loai: 'themChu', noiDung: 'Docker', batDau: 5, kieu: { mau: '#ffe14d', y: 0.5 } } } });
  });
});
