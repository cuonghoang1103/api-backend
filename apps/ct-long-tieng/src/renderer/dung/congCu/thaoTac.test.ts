import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { duAnMoi } from '../../../shared/duAn';
import { hoanTac, lichSuMoi, thucHienLenh, type LichSu, type Lenh } from '../../../shared/lenh';
import { datLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from '../troLyCongCu';
import { CONG_CU_THEM } from './index';
import { HANH_DONG_THAO_TAC, KHOA_MA_HOA } from './thaoTac';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

function nguCanh(t = 7) {
  let ls: LichSu = lichSuMoi({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 60, amLuong: 1, tat: false }] } as never);
  const n: NguCanhTroLy = {
    mucId: 'muc-thu',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 10, gop ?? null, Date.now()); ls = r.ls; return r.kq; },
    cauVi: [], kho: [], t, tenNguon: () => 'Video chính',
  };
  return { n, ls: () => ls, datLs: (x: LichSu) => { ls = x; } };
}

let goi: Array<[string, unknown[]]> = [];
let congThuc: Array<{ id: string; ten: string; prompt: string; cheDo: string; taoLuc: number }> = [];
let tach: { tach?: { giong: string; nhac: string }; khoa: string } = { khoa: 'k1' };
let viec: Array<{ loai: string; khoa?: string; giai: string; phanTram: number }> = [];
let dauPhat: number | null = null;
const kho = new Map<string, string>();

beforeEach(() => {
  goi = []; congThuc = []; tach = { khoa: 'k1' }; viec = []; dauPhat = null; kho.clear();
  const ghi = (ten: string) => (...a: unknown[]) => { goi.push([ten, a]); };
  (globalThis as unknown as { window: unknown }).window = {
    __ctltDung: { tua: (t: number) => { dauPhat = t; } },
    ctlt: {
      anhTuDuongDan: async (muc: string, p: string) => {
        ghi('anhTuDuongDan')(muc, p);
        return p.endsWith('.png') ? { ok: true, tep: 'abcdef1234.png', url: PNG } : { ok: false, loi: 'Chỉ nhận ảnh…' };
      },
      congThucDoc: async () => ({ ds: congThuc, tep: '/x' }),
      congThucGhi: async (ds: typeof congThuc) => { congThuc = ds; return { ok: true, ds }; },
      tuLieu: async () => ({ ...tach }),
      congCu: async () => ({ viec }),
      tachNhac: async (muc: string, ban: string) => { ghi('tachNhac')(muc, ban); viec = [{ loai: 'tach', khoa: 'k1', giai: 'chay', phanTram: 12 }]; return { ok: true }; },
      hienTep: async (muc: string, ten: string) => { ghi('hienTep')(muc, ten); },
    },
  };
  (globalThis as unknown as { localStorage: unknown }).localStorage = { setItem: (k: string, v: string) => kho.set(k, v), getItem: (k: string) => kho.get(k) ?? null };
  datLuotGop(null);
});
afterAll(() => { delete (globalThis as { window?: unknown }).window; delete (globalThis as { localStorage?: unknown }).localStorage; });

describe('thao_tac (L4)', () => {
  it('đăng ký trong sổ công cụ + schema MCP khớp hanhDong', () => {
    expect(CONG_CU_THEM.thao_tac).toBeTypeOf('function');
    const json = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../../resources/mcp/cong-cu/thao-tac.json'), 'utf8'));
    expect(json[0].name).toBe('thao_tac');
    expect(json[0].inputSchema.properties.hanhDong.enum).toEqual([...HANH_DONG_THAO_TAC]);
    expect(json[0].description.length).toBeLessThanOrEqual(2000); // trần mô tả của CuongMini (TRAN_MO_TA)
  });

  it('hanhDong lạ ⇒ lỗi chỉ đường sang thuc_hien_lenh', async () => {
    const { n } = nguCanh();
    const r = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'xoa_het' }, n);
    expect(r.loi).toMatch(/thuc_hien_lenh/);
  });

  it('tua nhận "0:45", kẹp trong độ dài, không đổi dự án', async () => {
    const { n, ls } = nguCanh();
    const truoc = ls();
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tua', t: '0:45' }, n)).loi).toBeUndefined();
    expect(dauPhat).toBe(45);
    await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tua', t: 500 }, n);
    expect(dauPhat).toBe(60);
    expect(ls()).toBe(truoc);
  });

  it('nhap_anh: chép theo đường dẫn rồi themAnh qua lớp lệnh — một bước ⌘Z gỡ đúng lớp', async () => {
    const { n, ls, datLs } = nguCanh(7);
    const r = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'nhap_anh', duongDan: '~/Desktop/logo.png', batDau: '0:02', dai: 3 }, n);
    expect(r.loi).toBeUndefined();
    expect(goi[0]).toEqual(['anhTuDuongDan', ['muc-thu', '~/Desktop/logo.png']]);
    const l = n.duAn.lop[0] as { loai: string; tep: string; batDau: number; ketThuc: number; x: number; ten: string };
    expect(l).toMatchObject({ loai: 'anh', tep: 'abcdef1234.png', batDau: 2, ketThuc: 5, ten: 'logo' });
    expect(l.x).toBeCloseTo(0.86); // mặc định góc trên phải như logo
    datLs(hoanTac(ls()));
    expect(n.duAn.lop).toHaveLength(0);
  });

  it('nhap_anh suotVideo = cả bản dựng; đường dẫn bị main từ chối ⇒ báo lỗi, không chèn gì', async () => {
    const { n } = nguCanh();
    await xuLyCongCuTroLy('thao_tac', { hanhDong: 'nhap_anh', duongDan: '/a/logo.png', suotVideo: true, x: 0.1 }, n);
    expect(n.duAn.lop[0]).toMatchObject({ batDau: 0, ketThuc: 60, x: 0.1 });
    const r = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'nhap_anh', duongDan: '/a/bai.docx' }, n);
    expect(r.loi).toBeTruthy();
    expect(n.duAn.lop).toHaveLength(1);
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'nhap_anh' }, n)).loi).toMatch(/TUYỆT ĐỐI/);
  });

  it('nhap_anh trong lượt AI ⇒ dùng khoá gộp của lượt (cả lượt một bước ⌘Z)', async () => {
    const { n, ls, datLs } = nguCanh();
    datLuotGop('luot:ai-1');
    n.thucHien({ loai: 'themChu', noiDung: 'A', batDau: 0 }, 'luot:ai-1');
    await xuLyCongCuTroLy('thao_tac', { hanhDong: 'nhap_anh', duongDan: '/a/logo.png' }, n);
    expect(n.duAn.lop).toHaveLength(2);
    datLs(hoanTac(ls()));
    expect(n.duAn.lop).toHaveLength(0);
  });

  it('tach_giong_nhac: bắt đầu ⇒ đang chạy (tiến độ) ⇒ đã có (chỉ cách đặt amNguon)', async () => {
    const { n } = nguCanh();
    const a = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tach_giong_nhac' }, n);
    expect(goi).toEqual([['tachNhac', ['muc-thu', 'vi']]]);
    expect(JSON.stringify(a.ketQua)).toMatch(/batDau/);
    const b = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tach_giong_nhac' }, n);
    expect(b.ketQua).toMatchObject({ dang: true, phanTram: 12 });
    expect(goi).toHaveLength(1); // không chạy lại khi đang tách
    tach = { khoa: 'k1', tach: { giong: 'g', nhac: 'n' } };
    const c = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tach_giong_nhac' }, n);
    expect(JSON.stringify(c.ketQua)).toMatch(/amNguon/);
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'tach_giong_nhac', nguon: 'muc-khac' }, n)).loi).toMatch(/không có clip/);
  });

  it('luu_cong_thuc: lưu mới, không ghi đè tên trùng (kể cả khác dấu / hoa thường)', async () => {
    const { n } = nguCanh();
    const r = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'luu_cong_thuc', ten: 'Bản dọc TikTok', prompt: 'Làm bản 9:16 dài 45 s, phụ đề vàng' }, n);
    expect(r.loi).toBeUndefined();
    expect(congThuc).toHaveLength(1);
    expect(congThuc[0]).toMatchObject({ ten: 'Bản dọc TikTok', cheDo: 'sua' });
    const trung = await xuLyCongCuTroLy('thao_tac', { hanhDong: 'luu_cong_thuc', ten: 'ban doc tiktok', prompt: 'khác' }, n);
    expect(trung.loi).toMatch(/Đã có/);
    expect(congThuc).toHaveLength(1);
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'luu_cong_thuc', ten: 'X' }, n)).loi).toBeTruthy();
  });

  it('ma_hoa ghi đúng khoá mà hộp Xuất (ChonMaHoa.tsx) đọc; hien_tep chỉ gửi tên tệp', async () => {
    const { n } = nguCanh();
    const src = fs.readFileSync(path.resolve(__dirname, '../ChonMaHoa.tsx'), 'utf8');
    expect(src).toContain(`'${KHOA_MA_HOA}'`);
    await xuLyCongCuTroLy('thao_tac', { hanhDong: 'ma_hoa', ma: 'hevc' }, n);
    expect(kho.get(KHOA_MA_HOA)).toBe('hevc');
    expect((await xuLyCongCuTroLy('thao_tac', { hanhDong: 'ma_hoa', ma: 'av1' }, n)).loi).toBeTruthy();
    await xuLyCongCuTroLy('thao_tac', { hanhDong: 'hien_tep', ten: '/x/y/Bai 1 [TikTok].mp4' }, n);
    expect(goi.at(-1)).toEqual(['hienTep', ['muc-thu', 'Bai 1 [TikTok].mp4']]);
  });
});
