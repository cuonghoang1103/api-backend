/**
 * PBTRUOC (21/12): "Quay về phiên bản này" luôn về `sau` ⇒ với bản Tự lưu (sau ≈ hiện tại) không có đường về trạng thái
 * TRƯỚC chuỗi lệnh. Ca thật: dự án "How Hackers…" bản 05:31:42 — truoc = 1 clip / 725,24 s / 13 lớp, sau = 3 clip / 59 s /
 * 9 lớp. Khoá: chọn bên, câu xác nhận đúng đích, MỘT lệnh ⌘Z, lưu "Trước khi quay về", tương thích lời gọi cũ, lưu/mở lại.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from '../../shared/duAn';
import { apDung, hoanTac, lamLai, lichSuMoi, thucHienLenh } from '../../shared/lenh';
import { tomTatKhacBiet, type PhienBan } from '../../shared/phienBan';
import { cauTruocQuayVe, cauXacNhanQuayVe, khoaQuayVe, lenhQuayVe, luuTruocQuayVe, moTaTrangThai } from './phienBanDung';
import { TheoDoiSuaTay } from './phienBanTay';

/** Bản dài 12:05,24 (725,24 s), 13 lớp — như trước lần thử cắt/chèn. */
function banDai(): DuAn {
  let d = duAnMoi(725.24);
  for (let k = 0; k < 13; k += 1) d = apDung(d, { loai: 'themChu', noiDung: `Lớp ${k + 1}`, batDau: k * 50, ketThuc: k * 50 + 3 }).duAn;
  return d;
}
const t9 = (d: DuAn) => d.lop.slice(0, 9).map((l, k) => ({ ...l, batDau: k * 5, ketThuc: k * 5 + 3 }));
/** Bản thử 3 clip / 59 s / 9 lớp. */
function banThu(dai: DuAn): DuAn {
  let d = apDung(dai, { loai: 'catDauCuoi', cuoi: 42.9 }).duAn;
  d = apDung(d, { loai: 'chenDoan', nguon: 'muc-chen', a: 0, b: 16.3, t: 20.4 }).duAn;
  d = { ...d, lop: t9(dai) };
  return d;
}
const PB = (truoc: DuAn, sau: DuAn): PhienBan => ({ id: 'pb-20261221-053142-abcd', luc: new Date(2026, 11, 21, 5, 31, 42).getTime(), cau: 'Tự lưu', nguon: 'tu-luu', soLenh: 4, soBuoc: 0, tomTat: tomTatKhacBiet(truoc, sau), dungLuong: 1, truoc, sau });

let luu: unknown[] = [];
beforeEach(() => {
  luu = [];
  (globalThis as unknown as { window: unknown }).window = { ctlt: { phienBanLuu: async (_m: string, b: unknown) => { luu.push(b); return { ok: true, meta: { id: `pb-${luu.length}` } }; } } };
});

describe('PBTRUOC — quay về bản TRƯỚC / SAU', () => {
  it('mô tả đích + câu xác nhận ghi đúng độ dài, số clip, số lớp', () => {
    const t = banDai(); const s = banThu(t);
    expect(moTaTrangThai(t)).toBe('12:05,2 · 1 clip · 13 lớp · 1080p');
    expect(moTaTrangThai(s)).toMatch(/^0:59,2 · 3 clip · 9 lớp · 1080p$/);
    const bay = new Date(2026, 11, 21, 9).getTime();
    expect(cauXacNhanQuayVe(PB(t, s), 'truoc', bay)).toMatch(/bản TRƯỚC của phiên bản 05:31 \(12:05,2 · 1 clip · 13 lớp · 1080p\)/);
    expect(cauXacNhanQuayVe(PB(t, s), 'sau', bay)).toMatch(/bản SAU .*3 clip · 9 lớp/);
    expect(cauTruocQuayVe(PB(t, s), 'truoc', bay)).toBe('Trước khi quay về bản trước 05:31');
  });

  it('về TRƯỚC = MỘT lệnh ⌘Z: đúng 1 clip / 725,24 s / 13 lớp; undo về bản thử, redo lại; lưu/mở lại giữ nguyên', () => {
    const t = banDai(); const s = banThu(t);
    let ls = lichSuMoi(s);
    const r = thucHienLenh(ls, lenhQuayVe(PB(t, s), 'truoc'), 725.24, khoaQuayVe('x'), 1);
    expect(r.kq.loi).toBeUndefined();
    ls = r.ls;
    expect(ls.truoc).toHaveLength(1);
    expect(ls.hienTai.chuoi).toHaveLength(1);
    expect(ls.hienTai.chuoi[0].b).toBeCloseTo(725.24, 2);
    expect(ls.hienTai.lop).toHaveLength(13);
    const u = hoanTac(ls);
    expect(u.hienTai).toBe(s);
    expect(lamLai(u).hienTai.lop).toHaveLength(13);
    const mo = chuanHoaDuAn(JSON.parse(JSON.stringify(ls.hienTai)), 725.24);
    expect(mo.chuoi).toHaveLength(1);
    expect(mo.lop.map((l) => l.id)).toEqual(t.lop.map((l) => l.id));
  });

  it('tương thích lời gọi cũ: không chọn bên ⇒ SAU; phiên bản thiếu truoc ⇒ SAU', () => {
    const t = banDai(); const s = banThu(t);
    expect((lenhQuayVe(PB(t, s)) as { duAn: DuAn }).duAn).toBe(s);
    expect((lenhQuayVe({ id: 'x', sau: s }, 'truoc') as { duAn: DuAn }).duAn).toBe(s);
  });

  it('trước khi quay về LUÔN lưu một phiên bản của trạng thái hiện tại (có / không có bộ theo dõi sửa tay)', async () => {
    const t = banDai(); const s = banThu(t);
    // Không có bộ theo dõi ⇒ gọi thẳng máy, cho phép trùng.
    expect(await luuTruocQuayVe('muc', s, 'Trước khi quay về bản trước 05:31')).toBeNull();
    expect(luu[0]).toMatchObject({ cau: 'Trước khi quay về bản trước 05:31', nguon: 'sua-tay', choPhepGiong: true, sau: s });
    // Có bộ theo dõi (kể cả 0 lệnh tay chưa lưu) ⇒ vẫn lưu khi có nhãn.
    luu = [];
    let hienTai = s;
    const td = new TheoDoiSuaTay({ duAn: () => hienTai, luu: async (b: unknown) => { luu.push(b); return { ok: true, meta: { id: 'pb-x' } as never }; } } as never);
    const loi = td.quayVe(() => { hienTai = t; return null; }, 'Trước khi quay về bản trước 05:31');
    expect(loi).toBeNull();
    await new Promise((r) => setTimeout(r, 0));
    expect(luu).toHaveLength(1);
    expect(luu[0]).toMatchObject({ cau: 'Trước khi quay về bản trước 05:31', sau: s, choPhepGiong: true });
  });
});
