/**
 * PBMCP — phiên bản cho chuỗi lời gọi của Claude Code NGOÀI app: chuỗi chỉ đọc không tạo bản; chuỗi ghi = MỘT bản
 * (các lần lưu sau THAY bản trước); `truoc` = dự án trước lời gọi ghi đầu; chuỗi mới / đóng ⇒ lưu nốt; nối thật với
 * `taoGopLuotNgoai` (khoá ⌘Z) + bộ đếm lệnh `demLenhLuot`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { apDung } from '../../shared/lenh';
import type { MetaPhienBan } from '../../shared/phienBan';
import { cauChuoiNgoai, GomPhienBanNgoai, HOAN_LUU_MS, type KqLuuNgoai, type VaoLuuNgoai } from './phienBanNgoai';
import { NGHI_MS, taoGopLuotNgoai } from './luotNgoai';
import { boDemLuot, demLenhLuot, soLenhLuot } from './phienBanDung';

const goc = (): DuAn => ({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false }] } as never);

let duAn: DuAn;
let luu: VaoLuuNgoai[];
let so = 0;
let luot: string | null = null;
const K = { lay: () => luot, dat: (k: string | null) => { luot = k; } };
const luuGia = async (v: VaoLuuNgoai): Promise<KqLuuNgoai> => {
  luu.push(v);
  so++;
  return { ok: true, meta: { id: `pb-20261216-1300${String(so).padStart(2, '0')}-m${so}`, luc: v.luc, cau: v.cau, nguon: v.nguon } as MetaPhienBan };
};
/** Công cụ giả: `ghi` áp một lệnh thật với khoá lượt hiện hành (như TrinhDung.thucHien ⇒ demLenhLuot). */
const congCu = async (ten: string): Promise<{ ketQua?: unknown }> => {
  if (ten.startsWith('doc')) return { ketQua: 'chỉ đọc' };
  duAn = apDung(duAn, { loai: 'themChu', noiDung: ten, batDau: 1, ketThuc: 2 }).duAn;
  demLenhLuot(luot);
  return { ketQua: 'ok' };
};
const xa = async (ms = 0) => { await vi.advanceTimersByTimeAsync(ms); };

describe('PBMCP — phiên bản cho Claude Code ngoài app', () => {
  let gom: GomPhienBanNgoai;
  let daLuu: string[];
  let g: (ten: string, ts: unknown) => Promise<{ ketQua?: unknown; loi?: string }>;
  beforeEach(() => {
    vi.useFakeTimers();
    duAn = goc();
    luu = [];
    daLuu = [];
    luot = null;
    gom = new GomPhienBanNgoai({ duAn: () => duAn, soLenh: soLenhLuot, boDem: boDemLuot, luu: luuGia, daLuu: (m) => daLuu.push(m.id) });
    g = taoGopLuotNgoai(congCu, { ...K, batDauGoi: (k, ten) => gom.batDauGoi(k, ten) }, () => Date.now());
  });
  afterEach(() => { vi.useRealTimers(); });

  it('chuỗi CHỈ ĐỌC ⇒ không có phiên bản nào', async () => {
    await g('doc_du_an', {});
    await g('doc_kho', {});
    await xa(HOAN_LUU_MS + 10);
    await gom.dong();
    expect(luu).toEqual([]);
  });

  it('chuỗi ghi ⇒ MỘT bản nguồn mcp-ngoai sau khoảng lặng; truoc = trước lời gọi ghi đầu; lần lưu sau THAY bản đó', async () => {
    const d0 = duAn;
    await g('doc_du_an', {});
    await g('thuc_hien_lenh', {});
    await g('them_tu_kho', {});
    expect(luu).toHaveLength(0); // chưa lặng đủ
    await xa(HOAN_LUU_MS + 10);
    expect(luu).toHaveLength(1);
    expect(luu[0]).toMatchObject({ nguon: 'mcp-ngoai', soLenh: 2, soBuoc: 2, cau: 'Claude Code ngoài app: thuc_hien_lenh, them_tu_kho' });
    expect(luu[0].truoc).toBe(d0);
    expect(luu[0].sau).toBe(duAn);
    expect(luu[0].thay).toBeUndefined();
    // Cùng chuỗi (< 90 s): lời gọi ghi nữa ⇒ lưu lại, thay bản vừa lưu, truoc giữ nguyên đầu chuỗi.
    await xa(10_000);
    await g('thuc_hien_lenh', {});
    await xa(HOAN_LUU_MS + 10);
    expect(luu).toHaveLength(2);
    expect(luu[1].thay).toBe(daLuu[0]);
    expect(luu[1].truoc).toBe(d0);
    expect(luu[1].soLenh).toBe(3);
    expect(luu[1].soBuoc).toBe(3);
  });

  it('nghỉ quá NGHI_MS ⇒ chuỗi mới (khoá ⌘Z mới) ⇒ bản MỚI, không thay bản cũ', async () => {
    await g('thuc_hien_lenh', {});
    await xa(HOAN_LUU_MS + 10);
    const d1 = duAn;
    await xa(NGHI_MS + 1);
    await g('them_tu_kho', {});
    await xa(HOAN_LUU_MS + 10);
    expect(luu).toHaveLength(2);
    expect(luu[1].thay).toBeUndefined();
    expect(luu[1].truoc).toBe(d1);
    expect(luu[1].soLenh).toBe(1); // bộ đếm khoá cũ đã bỏ, khoá mới đếm từ 0
  });

  it('đóng trình dựng giữa khoảng lặng ⇒ lưu nốt ngay; sau đó bỏ qua lời gọi', async () => {
    await g('thuc_hien_lenh', {});
    await gom.dong();
    await gom.doi();
    expect(luu).toHaveLength(1);
    await g('thuc_hien_lenh', {});
    await xa(HOAN_LUU_MS + 10);
    expect(luu).toHaveLength(1);
  });

  it('lời gọi chồng nhau: chỉ lưu khi lời gọi cuối xong', async () => {
    let tha!: () => void;
    const cham = new Promise<void>((r) => { tha = r; });
    const g2 = taoGopLuotNgoai(async (ten) => { if (ten === 'cham') { await cham; } return congCu(ten === 'cham' ? 'xoa_phong' : ten); },
      { ...K, batDauGoi: (k, ten) => gom.batDauGoi(k, ten) }, () => Date.now());
    const p = g2('cham', {});
    await g2('thuc_hien_lenh', {});
    await xa(HOAN_LUU_MS * 3);
    expect(luu).toHaveLength(0);
    tha();
    await p;
    await xa(HOAN_LUU_MS + 10);
    expect(luu).toHaveLength(1);
    expect(luu[0].cau).toBe('Claude Code ngoài app: thuc_hien_lenh, cham');
  });

  it('lượt Trợ lý TRONG app đang chạy ⇒ lời gọi đi theo lượt đó, bộ gom không lưu gì', async () => {
    luot = 'luot:ai-9';
    await g('thuc_hien_lenh', {});
    await xa(HOAN_LUU_MS + 10);
    await gom.dong();
    expect(luu).toEqual([]);
    boDemLuot('luot:ai-9');
  });

  it('tiêu đề: tối đa 4 tên công cụ', () => {
    expect(cauChuoiNgoai([])).toBe('Claude Code ngoài app');
    expect(cauChuoiNgoai(['a', 'b', 'c', 'd', 'e', 'f'])).toBe('Claude Code ngoài app: a, b, c, d +2');
  });
});
