import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { lichSuMoi, thucHienLenh, type Lenh } from '../../shared/lenh';
import { boLuot, ganLuot, goiTrongPhien, huyLuotCuaMuc, loiDaChuyen, mucCuaLuot, tachMucId, taoPhien, taoTuLuu } from './phienDung';
import { xuLyCongCuTroLy, type NguCanhTroLy } from './troLyCongCu';

/** Đồng hồ giả: hẹn / bỏ hẹn / chạy tới mốc. */
function dongHo() {
  let bayGio = 0;
  const viec = new Map<number, { luc: number; f: () => void }>();
  let id = 0;
  return {
    hen: (f: () => void, ms: number) => { id += 1; viec.set(id, { luc: bayGio + ms, f }); return id; },
    bo: (h: unknown) => { viec.delete(h as number); },
    toi: (ms: number) => {
      bayGio += ms;
      for (const [k, v] of [...viec].sort((a, b) => a[1].luc - b[1].luc)) if (v.luc <= bayGio) { viec.delete(k); v.f(); }
    },
  };
}

/**
 * Mô phỏng HAI lần mở trình dựng (mục A rồi B) đúng như TrinhDung nối các mảnh: lịch sử riêng, tự lưu riêng, phiên
 * riêng; "đĩa" là bảng mục → dự án. Đổi dự án = đóng A (cleanup) rồi mở B (remount theo key).
 */
function trinhDung(muc: string, dia: Map<string, DuAn>, dh: ReturnType<typeof dongHo>) {
  const dau = dia.get(muc) ?? { ...duAnMoi(10), chuoi: [{ id: `${muc}-c1`, nguon: '', a: 0, b: 10, amLuong: 1, tat: false }] } as DuAn;
  let ls = lichSuMoi(dau);
  const phien = taoPhien(muc, () => `Mục ${muc}`);
  const tuLuu = taoTuLuu<DuAn>((d) => { dia.set(muc, d); }, 700, dh.hen, dh.bo);
  tuLuu.doi(ls.hienTai);
  const thucHien = (l: Lenh, gop: string | null = null) => {
    if (!phien.conMo()) return { duAn: ls.hienTai, loi: phien.loi() };
    const r = thucHienLenh(ls, l, 10, gop, 0);
    ls = r.ls;
    tuLuu.doi(ls.hienTai);
    return r.kq;
  };
  const n: NguCanhTroLy = { mucId: muc, get duAn() { return ls.hienTai; }, thucHien, cauVi: [], kho: [], t: 0, tenNguon: () => muc };
  return {
    n, thucHien, phien, ls: () => ls,
    goi: (ten: string, ts: unknown, kiem?: () => string | null) => goiTrongPhien(phien, () => xuLyCongCuTroLy(ten, ts, n), kiem),
    /** cleanup của TrinhDung khi đổi dự án / đóng. */
    dong: () => { phien.dong(); tuLuu.xaNgay(); huyLuotCuaMuc(muc); },
  };
}

describe('CHEO — đổi dự án khi còn việc dở', () => {
  it('sửa A rồi đổi sang B trong < 0,7 s: sửa đổi của A được LƯU NGAY vào A, B không dính', () => {
    const dh = dongHo();
    const dia = new Map<string, DuAn>();
    const a = trinhDung('A', dia, dh);
    a.thucHien({ loai: 'themChu', noiDung: 'SUA-NHANH', batDau: 1, ketThuc: 3 });
    dh.toi(300);
    expect(dia.has('A')).toBe(false); // chưa tới hẹn
    a.dong();
    const b = trinhDung('B', dia, dh);
    dh.toi(2000);
    expect(dia.get('A')?.lop.map((l) => (l as { noiDung?: string }).noiDung)).toEqual(['SUA-NHANH']);
    expect(b.ls().hienTai.lop).toHaveLength(0);
    expect(dia.has('B')).toBe(false); // B chưa sửa gì thì không ghi
  });

  it('tự lưu vẫn hẹn 0,7 s và gộp nhiều sửa liền nhau thành một lần ghi; hoàn tác về mốc đã lưu thì không ghi', () => {
    const dh = dongHo();
    let ghi = 0;
    const tl = taoTuLuu<number>(() => { ghi += 1; }, 700, dh.hen, dh.bo);
    expect(tl.doi(1)).toBe(false);
    expect(tl.doi(2)).toBe(true);
    dh.toi(500);
    tl.doi(3);
    dh.toi(500);
    expect(ghi).toBe(0);
    dh.toi(300);
    expect(ghi).toBe(1);
    tl.doi(4);
    tl.doi(3); // về đúng bản vừa gửi
    dh.toi(2000);
    expect(ghi).toBe(1);
    expect(tl.xaNgay()).toBe(false);
  });

  it('công cụ dài (cắt khoảng lặng) đang chạy trên A mà đổi sang B: KHÔNG áp, trả lỗi rõ, cả A lẫn B nguyên', async () => {
    const dh = dongHo();
    const dia = new Map<string, DuAn>();
    let traDo!: (v: { ok: boolean; khoang: Array<{ nguon: string; a: number; b: number }> }) => void;
    (globalThis as unknown as { window: unknown }).window = { ctlt: { khoangLang: () => new Promise((r) => { traDo = r; }) } };
    const a = trinhDung('A', dia, dh);
    const dang = a.goi('cat_khoang_lang', {});
    await Promise.resolve();
    a.dong();
    const b = trinhDung('B', dia, dh);
    traDo({ ok: true, khoang: [{ nguon: '', a: 2, b: 4 }] });
    const r = await dang;
    expect(r.loi).toBe(loiDaChuyen('Mục A'));
    dh.toi(2000);
    expect(a.ls().hienTai.chuoi).toHaveLength(1);
    expect(b.ls().hienTai.chuoi).toHaveLength(1);
    expect(dia.size).toBe(0);
  });

  it('lượt Trợ lý trong app của A: đổi sang B ⇒ lượt bị dừng; lời gọi muộn của lượt đó tới B bị từ chối, B nguyên', async () => {
    const dh = dongHo();
    const dia = new Map<string, DuAn>();
    let khoaHienTai: string | null = null;
    let daHuy = 0;
    const a = trinhDung('A', dia, dh);
    khoaHienTai = 'luot:ai-1';
    ganLuot(khoaHienTai, 'A', () => { daHuy += 1; }, 'Mục A');
    expect(mucCuaLuot(khoaHienTai)).toBe('A');
    expect((await a.goi('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'X', batDau: 0, ketThuc: 1 } }, () => mucCuaLuot(khoaHienTai))).loi).toBeUndefined();
    // Lời gọi muộn: lượt chưa kịp dừng, khoá gộp còn treo.
    ganLuot('luot:ai-2', 'A', undefined, 'Mục A');
    a.dong();
    expect(daHuy).toBe(1);
    expect(mucCuaLuot('luot:ai-1')).toBeNull();
    const b = trinhDung('B', dia, dh);
    const r = await b.goi('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'CUA-A', batDau: 0, ketThuc: 1 } }, () => 'A');
    expect(r.loi).toBe(loiDaChuyen('Mục A'));
    expect(b.ls().hienTai.lop).toHaveLength(0);
    // Claude Code ngoài app (không gắn lượt) vẫn sửa được dự án đang mở; UI của B cũng vậy.
    expect((await b.goi('thuc_hien_lenh', { lenh: { loai: 'themChu', noiDung: 'B', batDau: 0, ketThuc: 1 } }, () => mucCuaLuot('luot:mcp-9'))).loi).toBeUndefined();
    expect(b.ls().hienTai.lop).toHaveLength(1);
    boLuot('luot:ai-2');
    dh.toi(2000);
    expect(dia.get('A')?.lop.map((l) => (l as { noiDung?: string }).noiDung)).toEqual(['X']);
  });

  it('hoàn tác sau khi đổi dự án chỉ chạm lịch sử của dự án đang mở', () => {
    const dh = dongHo();
    const dia = new Map<string, DuAn>();
    const a = trinhDung('A', dia, dh);
    a.thucHien({ loai: 'themChu', noiDung: 'A1', batDau: 0, ketThuc: 1 }, 'luot:k2-1');
    a.dong();
    const b = trinhDung('B', dia, dh);
    expect(b.ls().truoc).toHaveLength(0);
    // Lệnh muộn (cùng khoá gộp) vào trình dựng A đã đóng ⇒ từ chối, không gộp sang B.
    expect(a.thucHien({ loai: 'themChu', noiDung: 'A2', batDau: 0, ketThuc: 1 }, 'luot:k2-1').loi).toBe(loiDaChuyen('Mục A'));
    expect(b.ls().hienTai.lop).toHaveLength(0);
    dh.toi(2000);
    expect(dia.get('A')?.lop).toHaveLength(1);
  });
});

describe('CHEO — mucId tuỳ chọn trong lời gọi MCP', () => {
  it('khớp / không có ⇒ chạy, mucId bị tách khỏi tham số; lệch ⇒ lỗi rõ, không chạy', () => {
    expect(tachMucId({ a: 1 }, '2026-12-15 A')).toEqual({ ts: { a: 1 } });
    expect(tachMucId(undefined, 'A')).toEqual({ ts: undefined });
    expect(tachMucId({ a: 1, mucId: '2026-12-15 A' }, '2026-12-15 A')).toEqual({ ts: { a: 1 } });
    expect(tachMucId({ a: 1, mucId: '' }, 'A')).toEqual({ ts: { a: 1 } });
    const r = tachMucId({ a: 1, mucId: '2026-12-15 K2 thử' }, '2026-12-15 K5 thử', 'K5 thử');
    expect(r.ts).toEqual({ a: 1 });
    expect(r.loi).toMatch(/^Lệnh gửi cho dự án "K2 thử" nhưng trình dựng đang mở "K5 thử" — đã huỷ/);
  });
  it('lời gọi lệch mục qua đường MCP không sửa dự án đang mở; doc_du_an trả mucId để gửi kèm', async () => {
    const dh = dongHo();
    const dia = new Map<string, DuAn>();
    const b = trinhDung('B', dia, dh);
    const goiMcp = (ts: Record<string, unknown>) => { const t = tachMucId(ts, 'B'); return t.loi ? Promise.resolve({ loi: t.loi }) : b.goi('thuc_hien_lenh', t.ts); };
    expect(((await b.goi('doc_du_an', {})).ketQua as { mucId: string }).mucId).toBe('B');
    expect((await goiMcp({ mucId: 'A', lenh: { loai: 'themChu', noiDung: 'CUA-A', batDau: 0, ketThuc: 1 } })).loi).toMatch(/đã huỷ/);
    expect(b.ls().hienTai.lop).toHaveLength(0);
    expect((await goiMcp({ mucId: 'B', lenh: { loai: 'themChu', noiDung: 'CUA-B', batDau: 0, ketThuc: 1 } })).loi).toBeUndefined();
    expect(b.ls().hienTai.lop).toHaveLength(1);
  });
});

describe('CHEO vòng 3 — việc nặng bị dừng vì đổi dự án', () => {
  it('lời gọi MCP nhận nguyên câu "Đã dừng <việc> …" thay vì câu chung / "mã null"; lỗi thật sau khi đóng vẫn là câu chung', async () => {
    const cau = 'Đã dừng Bám theo vì bạn chuyển sang dự án khác — mở lại dự án "Mục A" để chạy lại.';
    const p1 = taoPhien('2026-12-15 A', () => 'Mục A');
    const r1 = goiTrongPhien(p1, async () => { p1.dong(); return { loi: `Bám theo lỗi: ${cau}` }; });
    expect((await r1).loi).toBe(cau);
    const p2 = taoPhien('2026-12-15 A', () => 'Mục A');
    const r2 = goiTrongPhien(p2, async () => { p2.dong(); return { loi: 'SAM 2 lỗi (mã null)' }; });
    expect((await r2).loi).toBe(loiDaChuyen('Mục A'));
    const p3 = taoPhien('2026-12-15 A', () => 'Mục A');
    const r3 = goiTrongPhien(p3, async () => { p3.dong(); return { ketQua: { khung: '9:16', clip: [{ clip: 'c1', loi: cau }] } }; });
    expect((await r3).loi).toBe(cau);
  });
});

