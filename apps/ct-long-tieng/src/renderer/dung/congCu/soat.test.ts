/**
 * 16/12 — sua_loi_soat (công cụ MCP + nút "Sửa hết" của bảng Soát đi cùng đường): khung đen ngắn phải bị cắt thật,
 * và câu trả về chỉ đếm lỗi có lệnh áp thành công; lỗi không sửa được nêu lý do và vẫn nằm lại trong danh sách.
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { duAnMoi } from '../../../shared/duAn';
import { tongDaiChuoi } from '../../../shared/chuoi';
import { hoanTac, lichSuMoi, thucHienLenh, type LichSu, type Lenh } from '../../../shared/lenh';
import type { LoiSoat } from '../../../shared/soatBanXuat';
import { datLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from '../troLyCongCu';
import { datKetQuaSoat, ketQuaSoat, suaLoiSoat } from './soat';

function nguCanh() {
  let ls: LichSu = lichSuMoi({ ...duAnMoi(10), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }] } as never);
  const n: NguCanhTroLy = {
    mucId: 'muc-thu',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 10, gop ?? null, Date.now()); ls = r.ls; return r.kq; },
    cauVi: [], kho: [], t: 0, tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls };
}

const DEN: LoiSoat = { ma: 'den-0', loai: 'khung-den', muc: 'loi', t: 4.2, den: 4.75, moTa: 'Khung đen 0,6 s', cachSua: '', sua: [{ kieu: 'cat-lang', a: 4.2, b: 4.75, dem: 0 }] };
const CHONG: LoiSoat = { ma: 'chong-x', loai: 'chong-chu', muc: 'loi', t: 1, den: 3, moTa: '', cachSua: '', sua: [{ kieu: 'doi-lop', id: 'khong-co', y: 0.2 }] };
const datKq = (loi: LoiSoat[]) => datKetQuaSoat({ mucId: 'muc-thu', tep: 'ban.mp4', luc: 0, tong: 10, khung: { rong: 1920, cao: 1080 }, do: null, loi, coMocTu: false, xuat: null });

beforeEach(() => {
  (globalThis as unknown as { window: unknown }).window = { dispatchEvent: () => true, ctlt: {} };
  datLuotGop(null);
});
afterAll(() => { delete (globalThis as { window?: unknown }).window; });

describe('sua_loi_soat', () => {
  it('khung đen 0,55 s ⇒ cắt thật, một bước ⌘Z', async () => {
    const { n, ls } = nguCanh();
    datKq([DEN]);
    const r = await xuLyCongCuTroLy('sua_loi_soat', {}, n);
    expect(r.loi).toBeUndefined();
    expect(String(r.ketQua)).toMatch(/^Đã sửa 1 lỗi — MỘT bước ⌘Z/);
    expect(tongDaiChuoi(n.duAn.chuoi)).toBeCloseTo(9.45, 3);
    expect(ketQuaSoat?.loi).toEqual([]);
    expect(tongDaiChuoi(hoanTac(ls()).hienTai.chuoi)).toBeCloseTo(10, 3);
  });

  it('có lệnh bị từ chối ⇒ "Đã sửa 1/2 lỗi, 1 lỗi không sửa được: …", lỗi đó còn trong danh sách', async () => {
    const { n } = nguCanh();
    datKq([DEN, CHONG]);
    const r = await suaLoiSoat(n, null);
    const cau = String(r.ketQua).split(' — ')[0];
    expect(cau).toBe('Đã sửa 1/2 lỗi, 1 lỗi không sửa được: chữ chồng chữ: Không có lớp "khong-co"');
    expect(ketQuaSoat?.loi.map((l) => l.ma)).toEqual(['chong-x']);
  });

  it('không lỗi nào áp được ⇒ trả loi (giao diện hiện thanh lỗi, không báo "đã sửa")', async () => {
    const { n } = nguCanh();
    datKq([CHONG]);
    const r = await xuLyCongCuTroLy('sua_loi_soat', {}, n);
    expect(r.ketQua).toBeUndefined();
    expect(r.loi).toMatch(/^Đã sửa 0\/1 lỗi, 1 lỗi không sửa được: chữ chồng chữ/);
  });
});
