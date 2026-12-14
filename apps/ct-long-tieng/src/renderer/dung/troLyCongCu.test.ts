import { describe, expect, it } from 'vitest';
import { duAnMoi } from '../../shared/duAn';
import { lichSuMoi, thucHienLenh, type Lenh } from '../../shared/lenh';
import { datLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from './troLyCongCu';

function nguCanh() {
  let ls = lichSuMoi({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }] } as never);
  const n: NguCanhTroLy = {
    mucId: 'm',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 10, gop ?? null, 1000); ls = r.ls; return r.kq; },
    cauVi: [{ batDau: 1, ketThuc: 2.5, chu: 'xin chào' }],
    kho: [{ id: 'f1', loai: 'font', nhom: 'serif', ten: 'Playfair Display', tenVi: 'Playfair', the: [], duongDan: 'font/pf.ttf', nguon: '', giayPhep: 'OFL', yeuCauGhiNguon: false, cauGhiNguon: null } as never],
    t: 0,
    tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls };
}

describe('công cụ Trợ lý AI', () => {
  it('đọc dự án / lệnh / phụ đề / kho', async () => {
    const { n } = nguCanh();
    expect(((await xuLyCongCuTroLy('doc_du_an', {}, n)).ketQua as { tongDai: number }).tongDai).toBe(10);
    expect(Object.keys((await xuLyCongCuTroLy('danh_sach_lenh', {}, n)).ketQua as object)).toContain('themChu');
    expect((await xuLyCongCuTroLy('doc_phu_de', { tu: 0, den: 5 }, n)).ketQua).toEqual([{ a: 1, b: 2.5, chu: 'xin chào' }]);
    expect((await xuLyCongCuTroLy('doc_kho', { loai: 'font' }, n)).ketQua).toMatchObject([{ id: 'f1', ten: 'Playfair Display' }]);
    expect((await xuLyCongCuTroLy('xoa_het', {}, n)).loi).toBeTruthy();
  });
  it('thực hiện mảng lệnh qua lớp lệnh, một bước hoàn tác; lệnh lạ báo lỗi riêng', async () => {
    const { n, ls } = nguCanh();
    const r = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: [{ loai: 'themChu', noiDung: 'A', batDau: 0, ketThuc: 2 }, { loai: 'datMau', thayDoi: { hat: 0.3 } }, { loai: 'phaMay' }] }, n);
    expect(r.ketQua).toMatchObject([{ loai: 'themChu', ok: true }, { loai: 'datMau', ok: true }, { loai: 'phaMay', loi: 'Không có lệnh này.' }]);
    expect(ls().hienTai.lop).toHaveLength(1);
    expect(ls().truoc).toHaveLength(1); // gộp một bước
    expect((await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: 'abc' }, n)).loi).toBeTruthy();
    // Ghi phẳng (không bọc thayDoi) vẫn áp dụng; lệnh không đổi gì thì có cảnh báo cho mô hình tự sửa.
    const id = ls().hienTai.lop[0].id;
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'suaLop', id, chuDong: { kieu: 'tung-tu' } } }, n);
    expect((ls().hienTai.lop[0] as { chuDong?: { kieu: string } }).chuDong?.kieu).toBe('tung-tu');
    const r2 = await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'suaLop', id, thayDoi: {} } }, n);
    expect(r2.ketQua).toMatchObject([{ ok: true, canhBao: expect.any(String) }]);
  });
  it('một LƯỢT trợ lý (nhiều lần gọi công cụ) = MỘT bước ⌘Z', async () => {
    const { n, ls } = nguCanh();
    datLuotGop('ai-luot-1');
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'A', batDau: 0, ketThuc: 2 } }, n);
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'B', batDau: 2, ketThuc: 4 } }, n);
    await xuLyCongCuTroLy('thuc_hien_lenh', { lenh: { loai: 'datMau', thayDoi: { hat: 0.2 } } }, n);
    datLuotGop(null);
    expect(ls().hienTai.lop).toHaveLength(2);
    expect(ls().truoc).toHaveLength(1);
  });
});
