/**
 * L2THU (16/12) — `phong_cach ap` chạy thật trong app: preset "cắt rất nhanh + whip" lên dự án 1 clip phải TÁCH theo
 * nhịp RỒI mới đặt chuyển cảnh lên các chỗ nối vừa có (trước đây chuyển cảnh tính trên dự án 1 clip ⇒ luôn bỏ qua).
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { duAnMoi } from '../../../shared/duAn';
import { hoanTac, lichSuMoi, thucHienLenh, type LichSu, type Lenh } from '../../../shared/lenh';
import { chuanHoaPhongCach, phongCachTuMoTa, SCHEMA_PHONG_CACH } from '../../../shared/phongCach';
import { datLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from '../troLyCongCu';

const TONG = 40;
function nguCanh() {
  let ls: LichSu = lichSuMoi({ ...duAnMoi(TONG), chuoi: [{ id: 'c1', nguon: '', a: 0, b: TONG, amLuong: 1, tat: false }] } as never);
  const n: NguCanhTroLy = {
    mucId: 'muc-thu',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, TONG, gop ?? null, Date.now()); ls = r.ls; return r.kq; },
    cauVi: Array.from({ length: 13 }, (_, i) => ({ batDau: i * 3 + 0.2, ketThuc: i * 3 + 2.7, chu: `câu ${i}` })),
    kho: [], t: 0, tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls, undo: () => { ls = hoanTac(ls); } };
}

const now = new Date().toISOString();
const PC = chuanHoaPhongCach({ schema: SCHEMA_PHONG_CACH, id: 'pc-thu', ten: 'Thử', taoLuc: now, suaLuc: now, nguon: { loai: 'chu', ten: '' }, ...phongCachTuMoTa('kiểu MrBeast: cắt rất nhanh, chữ vàng to, nhạc sôi động'), ghiChu: [] })!;

beforeEach(() => {
  (globalThis as unknown as { window: unknown }).window = {
    dispatchEvent: () => true,
    ctlt: { phongCachDoc: async () => ({ ds: [PC], tep: '/tmp/x' }), docDuAn: async () => ({ rong: 1080, cao: 1920 }) },
  };
  datLuotGop(null);
});
afterAll(() => { delete (globalThis as { window?: unknown }).window; });

describe('phong_cach ap', () => {
  it('nhịp trước ⇒ chuyển cảnh nhanh có ở mọi chỗ nối mới; cả lượt là MỘT bước ⌘Z', async () => {
    const { n, undo } = nguCanh();
    const r = await xuLyCongCuTroLy('phong_cach', { hanhDong: 'ap', id: 'pc-thu', phan: ['nhip', 'chuyenCanh', 'phuDe', 'am'] }, n);
    expect(r.loi).toBeUndefined();
    const kq = r.ketQua as { daLam: string[]; boQua: string[] };
    expect(kq.boQua.join()).not.toContain('1 clip');
    const d = n.duAn;
    expect(d.chuoi.length).toBeGreaterThan(5);
    expect(d.chuoi.slice(1).every((c) => c.chuyen?.kieu === 'zoom')).toBe(true);
    expect(d.phuDe).toMatchObject({ mau: '#ffd400', viTri: 'duoi', vungAnToan: true });
    expect(kq.daLam[0]).toMatch(/^nhịp: tách/);
    undo();
    expect(n.duAn.chuoi).toHaveLength(1);
    expect(n.duAn.phuDe.mau).not.toBe('#ffd400');
  });
});
