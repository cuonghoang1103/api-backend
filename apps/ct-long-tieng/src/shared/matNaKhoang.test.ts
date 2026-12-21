/**
 * Phạm vi thời gian (vào / ra) của vùng mặt nạ — tái hiện báo cáo 21/12 "KIỂM THỬ MẶT NẠ BÁM VẬT": vùng đặt + bám từ
 * 8,6 s nhưng bản xuất có ô mờ ở 0:00 (trước khoá đầu, `hinhTai` giữ vị trí khoá đầu ⇒ vùng áp CẢ clip).
 * Ràng buộc: dự án cũ / mặt nạ không có vào-ra giữ NGUYÊN ngữ nghĩa cũ, không tự đổi khi mở / lưu.
 * (Test logic thuần — không mở app, không ffmpeg. CHƯA CHẠY: chờ user duyệt.)
 */
import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, ghiLichSu, hoanTac, lamLai, lichSuMoi } from './lenh';
import { canhBaoKhoang, giayDungCua, luongMatNaXuat, vungCuaLuong } from './lenhMatNa';
import { vungHieuLucTai } from './matNaClip';

const d0 = duAnMoi(16);
const clip = d0.chuoi[0].id;
const hinh = (x: number, y: number) => ({ kieu: 'chu-nhat', phep: 'cong', x, y, rong: 0.2, cao: 0.15, xoay: 0, bo: 0, mem: 0, no: 0, dao: false, doMo: 1 });
// Dự án định dạng CŨ (trước 21/12): vùng làm mờ có vệt khoá bám 8,6 → 10,9 s và vùng tô đen tĩnh — không có vao/ra.
const DU_AN_CU = JSON.parse(JSON.stringify({
  ...d0,
  chuoi: [{
    ...d0.chuoi[0],
    vungMatNa: [
      { id: 'v1', ten: '', an: false, hieuUng: { kieu: 'mo', manh: 24 }, matNa: [{ id: 'm1', ...hinh(0.3, 0.6), khoa: [{ t: 8.6, x: 0.3, y: 0.6, rong: 0.2, cao: 0.15, xoay: 0 }, { t: 9.5, x: 0.35, y: 0.6, rong: 0.2, cao: 0.15, xoay: 0 }, { t: 10.9, x: 0.4, y: 0.62, rong: 0.2, cao: 0.15, xoay: 0 }] }] },
      { id: 'v2', ten: 'Che logo', an: false, hieuUng: { kieu: 'mau', mau: '#000000' }, matNa: [{ id: 'm1', ...hinh(0.8, 0.1), kieu: 'elip', mem: 4 }] },
    ],
  }],
})) as DuAn;

const luongCua = (d: DuAn, kieu: string) => luongMatNaXuat(d, 16, 16 / 9).find((x) => x.loai === 'tang' && x.hu?.kieu === kieu)!;
const coVungTai = (d: DuAn, T: number, kieu: string) => !!vungCuaLuong(d, luongCua(d, kieu), T)?.vung.length;
const khoaXuatTai = (d: DuAn, T: number, kieu: string) => luongCua(d, kieu).doan.find((x) => T >= x.a - 1e-9 && T < x.b)!.khoa;

describe('vùng mặt nạ — vào / ra', () => {
  it('TÁI HIỆN: dự án cũ, vùng bám từ 8,6 s vẫn áp ở 0:00 (ngữ nghĩa cũ được giữ, chỉ cảnh báo)', () => {
    const d = chuanHoaDuAn(DU_AN_CU, 16);
    expect(coVungTai(d, 0, 'mo')).toBe(true);
    expect(khoaXuatTai(d, 0, 'mo')).not.toBe('');
    expect(coVungTai(d, 9.2, 'mo')).toBe(true);
    expect(canhBaoKhoang({ a: 0, b: 16 }, d.chuoi[0].vungMatNa![0])).toEqual([{ kieu: 'toan-clip' }]);
  });

  it('dự án cũ: mở / lưu / mở lại không đổi ý nghĩa (không tự thêm vao/ra)', () => {
    const a = chuanHoaDuAn(DU_AN_CU, 16);
    const b = chuanHoaDuAn(JSON.parse(JSON.stringify(a)), 16);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    for (const v of b.chuoi[0].vungMatNa!) { expect(v).not.toHaveProperty('vao'); expect(v).not.toHaveProperty('ra'); }
    expect(b.chuoi[0].vungMatNa!.map((v) => v.matNa[0].khoa?.length ?? 0)).toEqual([3, 0]);
  });

  it('đặt vào / ra ⇒ ngoài khoảng vùng không vẽ (khung xem + luồng PNG bản xuất), trong khoảng vẫn vẽ', () => {
    const d = apDung(chuanHoaDuAn(DU_AN_CU, 16), { loai: 'suaMatNa', doiTuong: clip, vung: 'v1', vao: 8.6, ra: 10.9 }).duAn;
    expect(coVungTai(d, 0, 'mo')).toBe(false);
    expect(coVungTai(d, 8.5, 'mo')).toBe(false);
    expect(coVungTai(d, 8.6, 'mo')).toBe(true);
    expect(coVungTai(d, 10.9, 'mo')).toBe(true);
    expect(coVungTai(d, 11.2, 'mo')).toBe(false);
    expect(coVungTai(d, 0, 'mau')).toBe(true);
    expect(coVungTai(d, 15, 'mau')).toBe(true);
    expect(khoaXuatTai(d, 0, 'mo')).toBe('');
    expect(khoaXuatTai(d, 8.5, 'mo')).toBe('');
    expect(khoaXuatTai(d, 9.2, 'mo')).not.toBe('');
    expect(khoaXuatTai(d, 11.5, 'mo')).toBe('');
  });

  it('lưu / mở lại giữ vào / ra; undo / redo trả đúng trạng thái; bỏ chặn ⇒ về ngữ nghĩa cũ', () => {
    const goc = chuanHoaDuAn(DU_AN_CU, 16);
    let ls = lichSuMoi(goc);
    ls = ghiLichSu(ls, apDung(goc, { loai: 'suaMatNa', doiTuong: clip, vung: 'v1', vao: 8.6, ra: 10.9 }).duAn, null, 1);
    const luu = chuanHoaDuAn(JSON.parse(JSON.stringify(ls.hienTai)), 16);
    expect(luu.chuoi[0].vungMatNa![0]).toMatchObject({ vao: 8.6, ra: 10.9 });
    expect(coVungTai(luu, 0, 'mo')).toBe(false);
    ls = hoanTac(ls);
    expect(ls.hienTai.chuoi[0].vungMatNa![0]).not.toHaveProperty('vao');
    expect(coVungTai(ls.hienTai, 0, 'mo')).toBe(true);
    ls = lamLai(ls);
    expect(coVungTai(ls.hienTai, 0, 'mo')).toBe(false);
    const bo = apDung(ls.hienTai, { loai: 'suaMatNa', doiTuong: clip, vung: 'v1', vao: null, ra: null }).duAn;
    expect(bo.chuoi[0].vungMatNa![0]).not.toHaveProperty('vao');
    expect(coVungTai(bo, 0, 'mo')).toBe(true);
  });

  it('kẹp vào khúc clip, chặn ra ≤ vào; vùng mới vẽ tay KHÔNG có khoảng, nhưng có thể mang khoảng khi thêm', () => {
    const d = chuanHoaDuAn(DU_AN_CU, 16);
    expect(apDung(d, { loai: 'suaMatNa', doiTuong: clip, vung: 'v1', vao: 9, ra: 8 }).loi).toBeTruthy();
    expect(apDung(d, { loai: 'suaMatNa', doiTuong: clip, vung: 'v1', vao: -5, ra: 99 }).duAn.chuoi[0].vungMatNa![0]).toMatchObject({ vao: 0, ra: 16 });
    const tay = apDung(d0, { loai: 'themMatNa', doiTuong: clip, hinh: { kieu: 'elip' }, hieuUng: { kieu: 'mo', manh: 20 } }).duAn.chuoi[0].vungMatNa![0];
    expect(tay).not.toHaveProperty('vao');
    const t = apDung(d0, { loai: 'themMatNa', doiTuong: clip, hinh: { kieu: 'elip' }, hieuUng: { kieu: 'mo', manh: 20 }, vao: 3, ra: 5 }).duAn.chuoi[0].vungMatNa![0];
    expect(t).toMatchObject({ vao: 3, ra: 5 });
    expect(vungHieuLucTai(t, 2.9)).toBe(false);
    expect(vungHieuLucTai(t, 4)).toBe(true);
    expect(vungHieuLucTai({ ...t, an: true }, 4)).toBe(false);
  });

  it('cảnh báo qua cắt cảnh: chỉ khi điểm cắt lọt trong khoảng hiệu lực', () => {
    expect(canhBaoKhoang({ a: 0, b: 16 }, { vao: 8.6, ra: 10.9 }, [4.2, 11.5])).toEqual([]);
    expect(canhBaoKhoang({ a: 0, b: 16 }, { vao: 8.6 }, [4.2, 11.5])).toEqual([{ kieu: 'qua-cat-canh', tai: [11.5] }]);
    expect(canhBaoKhoang({ a: 0, b: 16 }, {}, [4.2])).toEqual([{ kieu: 'toan-clip' }, { kieu: 'qua-cat-canh', tai: [4.2] }]);
  });

  it('giây nguồn ⇒ giây dựng (clip cắt đầu + tốc độ 2×)', () => {
    const d = apDung(d0, { loai: 'suaClip', id: clip, a: 2, b: 12, toc: 2 }).duAn;
    expect(giayDungCua(d, clip, 6)).toBeCloseTo(2, 3);
  });

  it('video phủ không mang vào / ra (đã có điểm vào / ra riêng trên timeline)', () => {
    const v = chuanHoaDuAn({ ...d0, videoPhu: [{ id: 'p1', nguon: 'x', a: 0, b: 4, batDau: 1, vua: 'phu', x: 0.5, y: 0.5, rong: 0.4, bo: 0, amLuong: 0, an: false, vungMatNa: [{ id: 'v1', ten: '', an: false, hieuUng: { kieu: 'cat' }, vao: 1, ra: 2, matNa: [{ id: 'm1', kieu: 'elip', x: 0.5, y: 0.5, rong: 0.3, cao: 0.3 }] }] }] }, 16);
    const vg = v.videoPhu[0]?.vungMatNa?.[0];
    if (vg) { expect(vg).not.toHaveProperty('vao'); expect(vg).not.toHaveProperty('ra'); }
  });
});
