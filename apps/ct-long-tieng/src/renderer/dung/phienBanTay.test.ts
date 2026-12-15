/**
 * PBTAY — bộ theo dõi sửa tay: đếm lệnh tay (kéo gộp = một), ngưỡng 5 + nghỉ 60 s (đồng hồ giả), bản tự lưu THAY bản tự
 * lưu trước khi chưa có lượt AI xen vào, lưu tay có nhãn, đóng dự án, quay về, sổ đăng ký theo mục.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { apDung } from '../../shared/lenh';
import type { MetaPhienBan } from '../../shared/phienBan';
import {
  cauKetQuaLuuTay, dangKyTheoDoi, laBuocMoi, loaiKhoa, NGHI_TU_LUU_MS, TheoDoiSuaTay, theoDoiCua, type KqLuuTay, type VaoLuuTay,
} from './phienBanTay';

const goc = (): DuAn => ({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false }] } as never);

let duAn: DuAn;
let goi: VaoLuuTay[];
let so = 0;
const luuGia = async (v: VaoLuuTay): Promise<KqLuuTay> => {
  goi.push(v);
  so++;
  return { ok: true, meta: { id: `pb-20261216-1200${String(so).padStart(2, '0')}-x${so}`, luc: v.luc, cau: v.cau, nguon: v.nguon } as MetaPhienBan };
};
/** Một lệnh tay thật (đổi dự án) rồi báo bộ theo dõi. */
const sua = (t: TheoDoiSuaTay, i: number, khoa: string | null = null, luc = performance.now()) => {
  duAn = apDung(duAn, { loai: 'themChu', noiDung: `Chữ ${i}`, batDau: i, ketThuc: i + 1 }).duAn;
  t.ghiLenh(khoa, luc);
};
const moi = () => new TheoDoiSuaTay({ luu: luuGia, duAn: () => duAn });
const xa = async () => { await vi.advanceTimersByTimeAsync(0); };

beforeEach(() => { vi.useFakeTimers(); duAn = goc(); goi = []; so = 0; });
afterEach(() => { vi.useRealTimers(); });

describe('phân loại lệnh', () => {
  it('khoá lượt AI / công cụ ⇒ ai; Quay về ⇒ quay-ve; khoá UI / null / cắt multicam lúc phát ⇒ tay', () => {
    expect(loaiKhoa(null)).toBe('tay');
    expect(loaiKhoa('keo-lop-l1')).toBe('tay');
    expect(loaiKhoa('luot:ai-1')).toBe('ai');
    expect(loaiKhoa('luot:mcp-1')).toBe('ai');
    expect(loaiKhoa('ai-17-abc')).toBe('ai');
    expect(loaiKhoa('luot:mc-phat-5')).toBe('tay');
    expect(loaiKhoa('phien-ban:pb-x:1')).toBe('quay-ve');
  });
  it('kéo cùng khoá trong 800 ms = một bước; khác khoá / quá cửa sổ / không khoá = bước mới', () => {
    expect(laBuocMoi(null, 'k', 0)).toBe(true);
    expect(laBuocMoi({ khoa: 'k', luc: 0 }, 'k', 500)).toBe(false);
    expect(laBuocMoi({ khoa: 'k', luc: 0 }, 'k', 900)).toBe(true);
    expect(laBuocMoi({ khoa: 'k', luc: 0 }, 'j', 10)).toBe(true);
    expect(laBuocMoi({ khoa: null, luc: 0 }, null, 10)).toBe(true);
    expect(laBuocMoi({ khoa: 'luot:mc-phat-1', luc: 0 }, 'luot:mc-phat-1', 60_000)).toBe(false);
  });
});

describe('tự lưu điểm mốc sửa tay', () => {
  it('4 lệnh + nghỉ 60 s ⇒ KHÔNG lưu; lệnh thứ 5 + nghỉ đủ 60 s ⇒ một bản tự lưu (truoc = lúc mở, soLenh 5)', async () => {
    const t = moi();
    const luc0 = goc();
    t.datGoc(luc0);
    for (let i = 0; i < 4; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi).toHaveLength(0);
    expect(t.trangThai().chuaLuu).toBe(4);
    sua(t, 4);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS - 1);
    expect(goi).toHaveLength(0); // chưa nghỉ đủ
    await vi.advanceTimersByTimeAsync(2);
    expect(goi).toHaveLength(1);
    expect(goi[0]).toMatchObject({ nguon: 'tu-luu', cau: '', soLenh: 5, truoc: luc0, sau: duAn });
    expect(goi[0].thay).toBeUndefined();
    expect(t.trangThai().chuaLuu).toBe(0);
  });

  it('sửa tiếp trong lúc chờ ⇒ hẹn giờ đếm lại từ đầu (chỉ lưu khi NGỪNG sửa 60 s)', async () => {
    const t = moi();
    t.datGoc(goc());
    for (let i = 0; i < 5; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(50_000);
    sua(t, 5);
    await vi.advanceTimersByTimeAsync(50_000);
    expect(goi).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(10_001);
    expect(goi).toHaveLength(1);
    expect(goi[0].soLenh).toBe(6);
  });

  it('kéo liên tục (cùng khoá, cách nhau < 800 ms) chỉ đếm một lệnh', async () => {
    const t = moi();
    t.datGoc(goc());
    for (let i = 0; i < 20; i++) sua(t, i, 'keo-lop-l1', 1000 + i * 30);
    expect(t.trangThai().chuaLuu).toBe(1);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi).toHaveLength(0);
  });

  it('bản tự lưu kế tiếp THAY bản trước (truoc đầu chuỗi, số lệnh cộng dồn) — danh sách không phình', async () => {
    const t = moi();
    const luc0 = goc();
    t.datGoc(luc0);
    for (let i = 0; i < 6; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    const id1 = 'pb-20261216-120001-x1';
    for (let i = 6; i < 12; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi).toHaveLength(2);
    expect(goi[1]).toMatchObject({ nguon: 'tu-luu', thay: id1, truoc: luc0, soLenh: 12, sau: duAn });
    // lần ba vẫn thay bản MỚI NHẤT (bản thứ hai), không phải bản đầu
    for (let i = 12; i < 17; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi[2]).toMatchObject({ thay: 'pb-20261216-120002-x2', truoc: luc0, soLenh: 17 });
  });

  it('có lệnh AI xen vào (lượt không lưu bản, vd. MCP ngoài) ⇒ bản tự lưu kế tiếp KHÔNG thay bản cũ', async () => {
    const t = moi();
    t.datGoc(goc());
    for (let i = 0; i < 5; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    sua(t, 50, 'luot:mcp-1'); // lệnh AI: không đếm là sửa tay
    expect(t.trangThai().chuaLuu).toBe(0);
    const sauAi = duAn;
    for (let i = 5; i < 10; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi).toHaveLength(2);
    expect(goi[1].thay).toBeUndefined();
    expect(goi[1].soLenh).toBe(5);
    expect(goi[1].truoc).not.toBe(sauAi); // mốc = bản tự lưu trước (gồm cả phần AI trong So sánh)
  });

  it('lượt AI đã lưu phiên bản (daCoPhienBan) ⇒ mốc mới = sau lượt, đếm lại từ 0, không thay bản tự lưu trước lượt', async () => {
    const t = moi();
    t.datGoc(goc());
    for (let i = 0; i < 5; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    sua(t, 1, null); sua(t, 2, null);
    const sauLuot = apDung(duAn, { loai: 'themChu', noiDung: 'AI', batDau: 0, ketThuc: 1 }).duAn;
    duAn = sauLuot;
    t.daCoPhienBan(sauLuot);
    await xa();
    expect(t.trangThai().chuaLuu).toBe(0);
    for (let i = 20; i < 25; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi).toHaveLength(2);
    expect(goi[1]).toMatchObject({ truoc: sauLuot, soLenh: 5 });
    expect(goi[1].thay).toBeUndefined();
  });
});

describe('không mất lệnh tay xen giữa', () => {
  it('sửa tay NGAY sau daCoPhienBan / trong lúc đang lưu vẫn được đếm (mốc chỉ dời tới số đã chụp)', async () => {
    const t = moi();
    t.datGoc(goc());
    sua(t, 0);
    t.daCoPhienBan(duAn);
    for (let i = 1; i < 6; i++) sua(t, i); // cùng tích tắc, trước khi bước mốc chạy
    await xa();
    expect(t.trangThai().chuaLuu).toBe(5);
    let mo: (v: KqLuuTay) => void = () => undefined;
    const t2 = new TheoDoiSuaTay({ luu: () => new Promise<KqLuuTay>((r) => { mo = r; }), duAn: () => duAn });
    t2.datGoc(goc());
    sua(t2, 0); sua(t2, 1);
    const p = t2.luuTay('');
    sua(t2, 2); // đến lúc máy đang ghi
    await xa();
    mo({ ok: true, meta: { id: 'pb-20261216-120000-a', luc: 0, cau: '', nguon: 'sua-tay' } as MetaPhienBan });
    await p;
    expect(t2.trangThai().chuaLuu).toBe(1);
  });
});

describe('lưu tay', () => {
  it('nhãn ⇒ nguồn sua-tay, cau = nhãn gọn, choPhepGiong; bản tự lưu sau đó không thay bản lưu tay', async () => {
    const t = moi();
    t.datGoc(goc());
    sua(t, 0); sua(t, 1);
    const r = await t.luuTay('  Bản   gửi duyệt ');
    expect(goi[0]).toMatchObject({ nguon: 'sua-tay', cau: 'Bản gửi duyệt', soLenh: 2, choPhepGiong: true });
    expect(cauKetQuaLuuTay(r, () => '12:00')).toBe('Đã lưu phiên bản 12:00 “Bản gửi duyệt”.');
    for (let i = 2; i < 7; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    expect(goi[1]).toMatchObject({ nguon: 'tu-luu', soLenh: 5, truoc: goi[0].sau });
    expect(goi[1].thay).toBeUndefined();
  });

  it('không nhãn ⇒ không choPhepGiong (máy bỏ qua bản trùng); lỗi máy ⇒ câu lỗi, giữ số chưa lưu', async () => {
    const t = new TheoDoiSuaTay({ luu: async () => ({ ok: false, loi: 'Đĩa đầy.' }), duAn: () => duAn });
    t.datGoc(goc());
    sua(t, 0);
    const r = await t.luuTay('');
    expect(cauKetQuaLuuTay(r, () => '')).toBe('Đĩa đầy.');
    expect(t.trangThai().chuaLuu).toBe(1);
    const t2 = moi();
    t2.datGoc(goc());
    await t2.luuTay('');
    expect(goi[0].choPhepGiong).toBeUndefined();
    expect(cauKetQuaLuuTay({ ok: true, boQua: 'Không có thay đổi từ phiên bản gần nhất.' }, () => '')).toBe('Không có thay đổi từ phiên bản gần nhất.');
  });
});

describe('đóng / chuyển dự án, quay về', () => {
  it('đóng khi còn sửa tay (dưới ngưỡng) ⇒ một bản tự lưu "Khi đóng dự án"; sau đó lệnh bị bỏ qua; không sửa ⇒ không lưu', async () => {
    const t = moi();
    t.datGoc(goc());
    sua(t, 0); sua(t, 1);
    await t.dong();
    expect(goi).toHaveLength(1);
    expect(goi[0]).toMatchObject({ nguon: 'tu-luu', cau: 'Khi đóng dự án', soLenh: 2 });
    sua(t, 3);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS * 2);
    expect(goi).toHaveLength(1);
    expect(await t.dong()).toBeNull();
    const t2 = moi();
    t2.datGoc(goc());
    expect(await t2.dong()).toBeNull();
    expect(goi).toHaveLength(1);
  });

  it('đóng sau một bản tự lưu cùng chuỗi ⇒ vẫn THAY (một điểm mốc)', async () => {
    const t = moi();
    t.datGoc(goc());
    for (let i = 0; i < 5; i++) sua(t, i);
    await vi.advanceTimersByTimeAsync(NGHI_TU_LUU_MS + 10);
    sua(t, 9);
    await t.dong();
    expect(goi[1]).toMatchObject({ cau: 'Khi đóng dự án', thay: 'pb-20261216-120001-x1', soLenh: 6 });
  });

  it('quay về khi còn sửa tay ⇒ tự lưu bản ĐANG dựng trước, rồi mốc = bản vừa quay về', async () => {
    const t = moi();
    const luc0 = goc();
    t.datGoc(luc0);
    sua(t, 0); sua(t, 1);
    const dangDung = duAn;
    const loi = t.quayVe(() => { duAn = luc0; return null; });
    expect(loi).toBeNull();
    await xa();
    expect(goi[0]).toMatchObject({ nguon: 'tu-luu', cau: 'Trước khi quay về phiên bản', sau: dangDung, soLenh: 2 });
    expect(t.trangThai().chuaLuu).toBe(0);
    sua(t, 5);
    await t.dong();
    expect(goi[1]).toMatchObject({ truoc: luc0, soLenh: 1 });
    expect(goi[1].thay).toBeUndefined();
  });

  it('quay về lỗi ⇒ trả lỗi; không sửa tay ⇒ không tự lưu gì', async () => {
    const t = moi();
    t.datGoc(goc());
    expect(t.quayVe(() => 'Dự án chưa nạp xong.')).toBe('Dự án chưa nạp xong.');
    await xa();
    expect(goi).toHaveLength(0);
  });

  it('sổ đăng ký theo mục: gỡ chỉ khi vẫn là bộ đó', () => {
    const a = moi();
    const b = moi();
    const boA = dangKyTheoDoi('M', a);
    expect(theoDoiCua('M')).toBe(a);
    dangKyTheoDoi('M', b);
    boA();
    expect(theoDoiCua('M')).toBe(b);
  });
});
