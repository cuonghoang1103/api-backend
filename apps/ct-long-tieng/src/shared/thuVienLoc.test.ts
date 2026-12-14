import { describe, expect, it } from 'vitest';
import type { MucThuVien } from './ipc';
import { capNhatViTri, chuanHoaNguoiDung, demKhay, locVaSap, maBoSuuTap, nguoiDungRong, trangThaiXem, type BoLoc } from './thuVienLoc';

const muc = (id: string, p: Partial<MucThuVien> = {}): MucThuVien => ({
  id, tieuDe: id, ngay: '', nguon: null, link: null, ngonNgu: 'en', thoiLuong: 100, vi: null, viGoc: null,
  coPhuDeVi: true, coPhuDeGoc: true, tongDungLuong: 1, taoLuc: 0, loai: 'long-tieng', daChinhSua: false, banXuat: [], anhBia: null, ...p,
});

describe('trạng thái xem', () => {
  it('chưa / dở / đã xem', () => {
    expect(trangThaiXem(undefined)).toBe('chua-xem');
    expect(trangThaiXem({ viTri: 2, thoiLuong: 100, daXem: false, capNhat: '' })).toBe('chua-xem');
    expect(trangThaiXem({ viTri: 40, thoiLuong: 100, daXem: false, capNhat: '' })).toBe('dang-xem');
    expect(trangThaiXem({ viTri: 96, thoiLuong: 100, daXem: false, capNhat: '' })).toBe('da-xem');
    expect(trangThaiXem({ viTri: 0, thoiLuong: 100, daXem: true, capNhat: '' })).toBe('da-xem');
  });
  it('tới gần cuối thì tự gắn đã xem, và giữ nguyên khi tua lại', () => {
    const a = capNhatViTri(undefined, 97, 100, 't1');
    expect(a.daXem).toBe(true);
    expect(capNhatViTri(a, 10, 100, 't2')).toMatchObject({ viTri: 10, daXem: true });
  });
});

describe('chuanHoaNguoiDung', () => {
  it('bỏ bộ sưu tập sai, gán trỏ bộ sưu tập không tồn tại, mã mục chứa "/"', () => {
    const n = chuanHoaNguoiDung({
      boSuuTap: [{ id: 'hoc', ten: ' Học ', mau: '#000' }, { id: 'HOA', ten: 'x' }, { id: 'hoc', ten: 'trùng' }],
      gan: { a: ['hoc', 'khong-co'], '../x': ['hoc'] },
      xem: { a: { viTri: -3, thoiLuong: 10, daXem: 'yes' } },
    });
    expect(n.boSuuTap).toEqual([{ id: 'hoc', ten: 'Học', mau: '#8b9bf5' }]);
    expect(n.gan).toEqual({ a: ['hoc'] });
    expect(n.xem.a).toMatchObject({ viTri: 0, thoiLuong: 10, daXem: false });
    expect(chuanHoaNguoiDung(null)).toEqual(nguoiDungRong());
  });
});

describe('locVaSap', () => {
  const ds = [
    muc('a', { tieuDe: 'Docker cơ bản', taoLuc: 1, thoiLuong: 130, tongDungLuong: 50, ngonNgu: 'en' }),
    muc('b', { tieuDe: 'Bài giảng Trung', taoLuc: 3, thoiLuong: 1600, tongDungLuong: 10, ngonNgu: 'zh', daChinhSua: true }),
    muc('c', { tieuDe: 'An toàn', taoLuc: 2, thoiLuong: null, tongDungLuong: 99, ngonNgu: null }),
  ];
  const nd = { ...nguoiDungRong(), boSuuTap: [{ id: 'k8s', ten: 'K8s', mau: '#8b9bf5' }], gan: { c: ['k8s'] }, xem: { a: { viTri: 50, thoiLuong: 130, daXem: false, capNhat: '2026-12-14' } } };
  const b = (p: Partial<BoLoc>): BoLoc => ({ tim: '', khay: 'tat-ca', ngonNgu: 'tat-ca', sapXep: 'ngay-moi', ...p });
  const ten = (x: MucThuVien[]) => x.map((m) => m.id);
  it('sắp xếp', () => {
    expect(ten(locVaSap(ds, nd, b({})))).toEqual(['b', 'c', 'a']);
    expect(ten(locVaSap(ds, nd, b({ sapXep: 'ngay-cu' })))).toEqual(['a', 'c', 'b']);
    expect(ten(locVaSap(ds, nd, b({ sapXep: 'ten' })))).toEqual(['c', 'b', 'a']);
    expect(ten(locVaSap(ds, nd, b({ sapXep: 'thoi-luong' })))).toEqual(['b', 'a', 'c']);
    expect(ten(locVaSap(ds, nd, b({ sapXep: 'dung-luong' })))).toEqual(['c', 'a', 'b']);
  });
  it('lọc theo khay, ngôn ngữ, tìm không dấu', () => {
    expect(ten(locVaSap(ds, nd, b({ khay: 'dang-xem' })))).toEqual(['a']);
    expect(ten(locVaSap(ds, nd, b({ khay: 'chua-xem' })))).toEqual(['b', 'c']);
    expect(ten(locVaSap(ds, nd, b({ khay: 'da-chinh-sua' })))).toEqual(['b']);
    expect(ten(locVaSap(ds, nd, b({ khay: 'bst:k8s' })))).toEqual(['c']);
    expect(ten(locVaSap(ds, nd, b({ ngonNgu: 'khac' })))).toEqual(['c']);
    expect(ten(locVaSap(ds, nd, b({ tim: 'bai giang' })))).toEqual(['b']);
  });
  it('đếm khay', () => {
    expect(demKhay(ds, nd)).toMatchObject({ 'tat-ca': 3, 'chua-xem': 2, 'dang-xem': 1, 'da-xem': 0, 'da-chinh-sua': 1, 'bst:k8s': 1 });
  });
  it('mã bộ sưu tập bỏ dấu + chống trùng', () => {
    expect(maBoSuuTap('Bài giảng Đồ hoạ', [])).toBe('bai-giang-do-hoa');
    expect(maBoSuuTap('K8s', ['k8s'])).toBe('k8s-2');
    expect(maBoSuuTap('!!!', [])).toBe('bo-suu-tap');
  });
});

describe('laBanXuat', () => {
  it('nhận bản xuất, không nhầm với bản VI', async () => {
    const { laBanXuat, doanVaiTro } = await import('./thuVien');
    expect(laBanXuat('Docker [chỉnh sửa].mp4')).toBe(true);
    expect(laBanXuat('Docker [chỉnh sửa 3].mp4')).toBe(true);
    expect(laBanXuat('Docker [VI].mp4')).toBe(false);
    expect(doanVaiTro('Docker [chỉnh sửa].mp4')).toBeNull();
  });
});
