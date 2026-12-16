/**
 * LOI043 — "Đọc lời nói" (doc_loi) báo "Chưa có mốc từng từ" trên mục lồng tiếng chỉ có phụ đề dịch theo câu, dù
 * chuan_bi_nguon vừa trả đủ lời. Khoá: mốc thật ưu tiên; thiếu ⇒ ước lượng từ .srt (không lỗi, có câu báo); không có
 * lời nào ⇒ mới báo lỗi.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { duAnMoi } from '../../shared/duAn';
import { lichSuMoi, thucHienLenh, type Lenh } from '../../shared/lenh';
import { docMocTuCacNguon, docMocTuNguon } from './mocTuNguon';
import { xuLyCongCuTroLy, type NguCanhTroLy } from './troLyCongCu';

const SRT = `1
00:00:00,000 --> 00:00:05,060
Docker, công cụ đóng gói phần mềm thành container chạy ổn định ở mọi môi trường.

2
00:00:05,453 --> 00:00:07,706
Container là gì, vì sao cần?

3
00:00:08,005 --> 00:00:11,356
Giả sử bạn viết app COBOL chạy trên bản Linux lạ.
`;
const THAT = [{ a: 0.1, b: 0.5, w: ' Docker,' }, { a: 0.6, b: 0.9, w: ' công' }];

function datCtlt(o: { tu?: typeof THAT | null; vi?: string | null; goc?: string | null }) {
  const ctlt = {
    docMocTu: vi.fn(async () => o.tu ?? null),
    docPhuDe: vi.fn(async (_id: string, loai: 'vi' | 'goc') => (loai === 'vi' ? o.vi ?? null : o.goc ?? null)),
    tuLieu: vi.fn(async () => { throw new Error('không có tư liệu'); }),
  };
  vi.stubGlobal('window', { ctlt, dispatchEvent: () => true, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem: () => undefined } });
  return ctlt;
}

function nguCanh(): NguCanhTroLy {
  let ls = lichSuMoi({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 12, amLuong: 1, tat: false }] } as never);
  return {
    mucId: 'm-loi043',
    get duAn() { return ls.hienTai; },
    thucHien: (l: Lenh, gop?: string | null) => { const r = thucHienLenh(ls, l, 10, gop ?? null, 1000); ls = r.ls; return r.kq; },
    cauVi: [], kho: [], t: 0, tenNguon: () => 'Video chính',
  };
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('docMocTuNguon', () => {
  it('có mốc Whisper thật ⇒ dùng nguyên, không ước lượng (không đọc .srt)', async () => {
    const c = datCtlt({ tu: THAT, vi: SRT });
    expect(await docMocTuNguon('m')).toEqual({ tu: THAT, uocLuong: false });
    expect(c.docPhuDe).not.toHaveBeenCalled();
  });
  it('chỉ có .srt theo câu (vi, rồi tới gốc) ⇒ mốc ước lượng, cờ uocLuong', async () => {
    datCtlt({ vi: SRT });
    const r = await docMocTuNguon('m');
    expect(r?.uocLuong).toBe(true);
    expect(r?.tu.length).toBe(16 + 6 + 11);
    datCtlt({ goc: SRT });
    expect((await docMocTuNguon('m'))?.uocLuong).toBe(true);
  });
  it('không có lời nào ⇒ null; nhiều nguồn ⇒ tách thieu / uoc', async () => {
    datCtlt({});
    expect(await docMocTuNguon('m')).toBeNull();
    const r = await docMocTuCacNguon('m', ['', '']);
    expect(r.thieu).toEqual(['(video chính)']);
    expect(r.uoc).toEqual([]);
  });
});

describe('công cụ theo lời trên mục chỉ có phụ đề câu (trước: lỗi "Chưa có mốc từng từ")', () => {
  it('doc_loi ⇒ ketQua đủ từ + báo ước lượng, KHÔNG loi', async () => {
    datCtlt({ vi: SRT });
    const r = await xuLyCongCuTroLy('doc_loi', {}, nguCanh());
    expect(r.loi).toBeUndefined();
    const k = r.ketQua as { soTu: number; loi: string; mocTu: string; ghiChuMocTu: string };
    expect(k.soTu).toBe(33);
    expect(k.loi.startsWith('[0]Docker,')).toBe(true);
    expect(k.mocTu).toBe('uoc-luong');
    expect(k.ghiChuMocTu).toMatch(/ước lượng từ phụ đề theo câu/);
  });
  it('doc_loi với mốc thật ⇒ không gắn cờ ước lượng', async () => {
    datCtlt({ tu: THAT, vi: SRT });
    const k = (await xuLyCongCuTroLy('doc_loi', {}, nguCanh())).ketQua as Record<string, unknown>;
    expect(k.soTu).toBe(2);
    expect(k.mocTu).toBeUndefined();
  });
  it('xoa_theo_loi cắt được trên mốc ước lượng (một chỗ, bản dựng ngắn lại) và báo ước lượng', async () => {
    datCtlt({ vi: SRT });
    const n = nguCanh();
    const r = await xuLyCongCuTroLy('xoa_theo_loi', { tu: 'COBOL' }, n);
    expect(r.loi).toBeUndefined();
    expect(String(r.ketQua)).toMatch(/Đã cắt 1 chỗ.*ước lượng/);
    expect(n.duAn.chuoi.reduce((s, c) => s + c.b - c.a, 0)).toBeLessThan(12);
  });
  it('phu_de_dong dựng được từ mốc ước lượng', async () => {
    datCtlt({ vi: SRT });
    const n = nguCanh();
    const r = await xuLyCongCuTroLy('phu_de_dong', {}, n);
    expect(r.loi).toBeUndefined();
    expect(String(r.ketQua)).toMatch(/từ 33 từ.*ước lượng/);
    expect(n.duAn.lop.some((l) => l.ten.startsWith('Phụ đề động'))).toBe(true);
  });
  it('không có lời nào ⇒ doc_loi vẫn báo lỗi rõ (gọi tao_phu_de)', async () => {
    datCtlt({});
    expect((await xuLyCongCuTroLy('doc_loi', {}, nguCanh())).loi).toMatch(/tao_phu_de/);
  });
});

describe('cat_tu_dem trên mục chỉ có phụ đề câu', () => {
  it('không cắt theo mốc ước lượng, nói rõ lý do (không lỗi)', async () => {
    const c = datCtlt({ vi: SRT });
    (c as unknown as { tuDem: unknown }).tuDem = vi.fn(async () => ({ ok: true, khoang: [], thieu: ['m-loi043'] }));
    const n = nguCanh();
    const r = await xuLyCongCuTroLy('cat_tu_dem', {}, n);
    expect(r.loi).toBeUndefined();
    expect(String(r.ketQua)).toMatch(/KHÔNG cắt từ đệm theo mốc ước lượng/);
    expect(n.duAn.chuoi.reduce((s, x) => s + x.b - x.a, 0)).toBe(12);
  });
});

describe('chuan_bi_nguon trên nguồn ĐÃ có .srt mà thiếu mốc từ', () => {
  it('KHÔNG chạy Whisper (sẽ đè phụ đề người dùng) — trả mocTu uoc-luong + cách lấy mốc thật', async () => {
    const c = datCtlt({ vi: SRT });
    const taoPhuDe = vi.fn(async () => ({ ok: true }));
    Object.assign(c, { taoPhuDe, thuVien: vi.fn(async () => [{ id: 'm-loi043', tieuDe: 'Docker', thoiLuong: 131 }]), congCu: vi.fn(async () => ({ viec: [] })) });
    const r = await xuLyCongCuTroLy('chuan_bi_nguon', {}, nguCanh());
    expect(r.loi).toBeUndefined();
    expect(taoPhuDe).not.toHaveBeenCalled();
    const x = (r.ketQua as { nguon: Array<Record<string, unknown>> }).nguon[0];
    expect(x.mocTu).toBe('uoc-luong');
    expect(x.coMocTu).toBe(false);
    expect(String(x.ghiChuMocTu)).toMatch(/thay phụ đề đang có/);
  });
  it('nguồn CHƯA có lời ⇒ vẫn chạy Whisper như cũ, ngôn ngữ mặc định vi', async () => {
    const c = datCtlt({});
    const taoPhuDe = vi.fn(async () => ({ ok: false, loi: 'thiếu model' }));
    Object.assign(c, { taoPhuDe, thuVien: vi.fn(async () => [{ id: 'm-loi043', tieuDe: 'Docker', thoiLuong: 131 }]), congCu: vi.fn(async () => ({ viec: [] })) });
    const r = await xuLyCongCuTroLy('chuan_bi_nguon', {}, nguCanh());
    expect(taoPhuDe).toHaveBeenCalledWith('m-loi043', 'vi');
    expect((r.ketQua as { nguon: Array<Record<string, unknown>> }).nguon[0].mocTu).toBe('khong');
  });
});
