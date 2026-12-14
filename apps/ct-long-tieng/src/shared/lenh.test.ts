import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import { apDung, ghiLichSu, hoanTac, lamLai, lichSuMoi, MO_TA_LENH, thucHienLenh, type Lenh } from './lenh';

const d0 = duAnMoi();

describe('lệnh lớp phủ', () => {
  it('thêm chữ ⇒ id mới, chuẩn hoá, không sửa dự án cũ', () => {
    const r = apDung(d0, { loai: 'themChu', noiDung: 'Xin chào', batDau: 2, kieu: { co: 9999, mau: '#FF0000' } });
    expect(r.idMoi).toBe('l1');
    expect(d0.lop).toHaveLength(0);
    const l = r.duAn.lop[0];
    expect(l).toMatchObject({ loai: 'chu', noiDung: 'Xin chào', batDau: 2, ketThuc: 7, co: 400, mau: '#ff0000' });
  });
  it('sửa lớp gộp sâu viền/nền, không đổi được loai/id', () => {
    const a = apDung(d0, { loai: 'themChu', batDau: 0 }).duAn;
    const b = apDung(a, { loai: 'suaLop', id: 'l1', thayDoi: { vien: { bat: true }, loai: 'anh', id: 'x' } as never }).duAn;
    const l = b.lop[0];
    expect(l.id).toBe('l1');
    expect(l.loai).toBe('chu');
    if (l.loai === 'chu') expect(l.vien).toEqual({ bat: true, mau: '#000000', day: 4 });
  });
  it('lớp không tồn tại ⇒ lỗi, dự án giữ nguyên', () => {
    const r = apDung(d0, { loai: 'xoaLop', id: 'khong-co' });
    expect(r.loi).toMatch(/Không có lớp/);
    expect(r.duAn).toBe(d0);
  });
  it('ảnh trỏ ra ngoài tài nguyên bị từ chối', () => {
    expect(apDung(d0, { loai: 'themAnh', tep: '../../x.png', tiLe: 1, batDau: 0 }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'themAnh', tep: 'abcdef1234.png', tiLe: 1.5, batDau: 0 }).idMoi).toBe('l1');
  });
  it('nhân bản + đổi thứ tự', () => {
    let d = apDung(d0, { loai: 'themHinh', kieu: 'khung', batDau: 1, ketThuc: 3 }).duAn;
    d = apDung(d, { loai: 'themNhan', kyTu: '🔥', batDau: 0 }).duAn;
    const r = apDung(d, { loai: 'nhanBanLop', id: 'l1' });
    expect(r.duAn.lop[2]).toMatchObject({ id: 'l3', batDau: 3, ketThuc: 5 });
    const x = apDung(r.duAn, { loai: 'doiThuTuLop', id: 'l3', huong: 'duoi-cung' }).duAn;
    expect(x.lop.map((l) => l.id)).toEqual(['l3', 'l1', 'l2']);
  });
});

describe('lệnh thời gian + cài đặt', () => {
  it('cắt đầu/cuối, kẹp theo thời lượng, cuối ≥ thời lượng ⇒ null', () => {
    expect(apDung(d0, { loai: 'catDauCuoi', dau: 5, cuoi: 50 }, 100).duAn).toMatchObject({ catDau: 5, catCuoi: 50 });
    expect(apDung(d0, { loai: 'catDauCuoi', cuoi: 120 }, 100).duAn.catCuoi).toBeNull();
    expect(apDung({ ...d0, catDau: 10 }, { loai: 'catDauCuoi', cuoi: 5 }, 100).loi).toBeTruthy();
  });
  it('cắt bỏ rồi giữ lại một phần', () => {
    const a = apDung(d0, { loai: 'catBoDoan', a: 20, b: 10 }, 100).duAn;
    expect(a.catBo).toEqual([{ a: 10, b: 20 }]);
    expect(apDung(a, { loai: 'giuLaiDoan', a: 12, b: 15 }).duAn.catBo).toEqual([{ a: 10, b: 12 }, { a: 15, b: 20 }]);
    expect(apDung(a, { loai: 'datLaiCat' }).duAn.catBo).toEqual([]);
  });
  it('tách tại t rồi xoá phần trước/sau', () => {
    expect(apDung(d0, { loai: 'tachXoa', t: 7, phia: 'truoc' }, 100).duAn.catDau).toBe(7);
    expect(apDung(d0, { loai: 'tachXoa', t: 7, phia: 'sau' }, 100).duAn.catCuoi).toBe(7);
  });
  it('âm thanh / khung / phụ đề đi qua chuẩn hoá', () => {
    expect(apDung(d0, { loai: 'datAmThanh', amLuong: 5 }).duAn.amThanh).toEqual({ ranh: 'vi', amLuong: 2 });
    expect(apDung(d0, { loai: 'datKhung', khung: '9:16', reX: 0.2 }).duAn.xuat).toMatchObject({ khung: '9:16', reX: 0.2 });
    expect(apDung(d0, { loai: 'datKhung', khung: '4:3' as never }).duAn.xuat.khung).toBe('goc');
    expect(apDung(d0, { loai: 'datPhuDe', thayDoi: { bat: true, nguon: 'ca-hai' } }).duAn.phuDe).toMatchObject({ bat: true, nguon: 'ca-hai' });
  });
  it('lệnh lạ ⇒ lỗi; mọi lệnh đều có mô tả', () => {
    expect(apDung(d0, { loai: 'lenhLa' } as unknown as Lenh).loi).toMatch(/Lệnh lạ/);
    expect(Object.keys(MO_TA_LENH)).toHaveLength(24);
  });
});

describe('mốc đánh dấu', () => {
  it('thêm (sắp theo thời gian, không trùng) và xoá mốc gần nhất', () => {
    let d = apDung(d0, { loai: 'themDanhDau', t: 9 }, 100).duAn;
    d = apDung(d, { loai: 'themDanhDau', t: 3, ten: 'Mở đầu' }, 100).duAn;
    expect(d.danhDau.map((x) => x.t)).toEqual([3, 9]);
    expect(apDung(d, { loai: 'themDanhDau', t: 3 }, 100).loi).toBeTruthy();
    expect(apDung(d, { loai: 'xoaDanhDau', t: 8.9 }).duAn.danhDau.map((x) => x.t)).toEqual([3]);
    expect(apDung(d, { loai: 'xoaDanhDau', t: 6 }).loi).toBeTruthy();
  });
});

describe('đoạn con (màn xem nguồn)', () => {
  it('thêm, sửa sao, dựng từ đoạn con, xoá', () => {
    let r = apDung(d0, { loai: 'themDoanCon', a: 40, b: 25 }, 100);
    expect(r.idMoi).toBe('d1');
    expect(r.duAn.doanCon[0]).toMatchObject({ a: 25, b: 40, ten: 'Đoạn 1', sao: 0 });
    let d = apDung(r.duAn, { loai: 'suaDoanCon', id: 'd1', sao: 9, ten: 'Cảnh biển' }).duAn;
    expect(d.doanCon[0]).toMatchObject({ sao: 5, ten: 'Cảnh biển' });
    d = { ...d, catBo: [{ a: 5, b: 8 }, { a: 30, b: 32 }] };
    r = apDung(d, { loai: 'dungDoanCon', id: 'd1' }, 100);
    expect(r.duAn).toMatchObject({ catDau: 25, catCuoi: 40, catBo: [{ a: 30, b: 32 }] });
    expect(apDung(r.duAn, { loai: 'xoaDoanCon', id: 'd1' }).duAn.doanCon).toEqual([]);
    expect(apDung(d0, { loai: 'themDoanCon', a: 3, b: 3.05 }, 100).loi).toBeTruthy();
  });
});

describe('lịch sử', () => {
  it('hoàn tác / làm lại', () => {
    let ls = lichSuMoi(d0);
    ls = thucHienLenh(ls, { loai: 'themChu', batDau: 0 }, 100, null, 0).ls;
    ls = thucHienLenh(ls, { loai: 'catDauCuoi', dau: 3 }, 100, null, 10).ls;
    expect(ls.truoc).toHaveLength(2);
    ls = hoanTac(ls);
    expect(ls.hienTai.catDau).toBe(0);
    expect(ls.hienTai.lop).toHaveLength(1);
    ls = lamLai(ls);
    expect(ls.hienTai.catDau).toBe(3);
    ls = hoanTac(hoanTac(ls));
    expect(ls.hienTai).toBe(d0);
    expect(hoanTac(ls)).toBe(ls);
  });
  it('kéo liên tục cùng khoá ⇒ một bước; quá cửa sổ ⇒ bước mới; lệnh mới xoá nhánh làm lại', () => {
    let ls = lichSuMoi(d0);
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.5 }, 100, 'am', 0).ls;
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.6 }, 100, 'am', 300).ls;
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.7 }, 100, 'am', 600).ls;
    expect(ls.truoc).toHaveLength(1);
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.8 }, 100, 'am', 5000).ls;
    expect(ls.truoc).toHaveLength(2);
    ls = hoanTac(ls);
    expect(ls.sau).toHaveLength(1);
    ls = ghiLichSu(ls, { ...ls.hienTai, catDau: 1 }, null, 6000);
    expect(ls.sau).toHaveLength(0);
  });
  it('lệnh lỗi không ghi lịch sử', () => {
    const ls = lichSuMoi(d0);
    const r = thucHienLenh(ls, { loai: 'xoaLop', id: 'x' }, 100, null, 0);
    expect(r.ls).toBe(ls);
    expect(r.kq.loi).toBeTruthy();
  });
});
