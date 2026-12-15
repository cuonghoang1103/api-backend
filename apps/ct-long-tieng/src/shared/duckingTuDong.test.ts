import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, hoanTac, lamLai, lichSuMoi, thucHienLenh, type Lenh, type LichSu } from './lenh';
import { batDauClip } from './chuoi';
import { dbTaiKf, kfHieuLuc } from './mixer';
import type { Doan } from './amTuDong';
import { chayLaiDucking, chuKyGiong, chuKyNhac, taoBoDucking } from './duckingTuDong';

/** Ba clip liền nhau 4 s / 4 s / 6 s, chỉ clip `noi` có lời; một bài nhạc nền phủ cả bản (0–14 s). */
function duAnThu(): DuAn {
  const d = duAnMoi(100);
  const goc = chuanHoaDuAn({
    ...d,
    chuoi: [
      { id: 'c1', nguon: '', a: 0, b: 4, amLuong: 1, tat: false },
      { id: 'noi', nguon: '', a: 10, b: 14, amLuong: 1, tat: false },
      { id: 'c3', nguon: '', a: 20, b: 26, amLuong: 1, tat: false },
    ],
  });
  return apDung(goc, { loai: 'themAmPhu', khoId: 'n', tep: 'am-thanh/nhac/n.mp3', kieu: 'nhac', batDau: 0, ketThuc: 14, thoiLuongTep: 60 }).duAn;
}
/** "Đo lời" giả: đoạn có lời = vị trí clip `noi` trên timeline (đúng điều kênh giọng sẽ đo được). */
const loiCua = (d: DuAn): Doan[] => {
  const i = d.chuoi.findIndex((c) => c.id === 'noi');
  if (i < 0) return [];
  const dau = batDauClip(d.chuoi)[i];
  return [[dau + 0.3, dau + (d.chuoi[i].b - d.chuoi[i].a) - 0.3]];
};
const CFG = { muc: -10, tanCong: 250, nha: 600, sfx: -4 };
const dbHl = (d: DuAn, t: number) => dbTaiKf(kfHieuLuc(d.amPhu[0]) ?? [], t - d.amPhu[0].batDau);

describe('K5 — tự chạy lại ducking khi sửa bản dựng', () => {
  let ls: LichSu;
  let soLanDo = 0;
  const lam = (lenh: Lenh, khoa: string | null = null) => { ls = thucHienLenh(ls, lenh, Infinity, khoa, performance.now()).ls; bo.khiDoi(ls); };
  const hoan = () => { ls = hoanTac(ls); bo.khiDoi(ls); };
  const lai = () => { ls = lamLai(ls); bo.khiDoi(ls); };
  let bo: ReturnType<typeof taoBoDucking>;

  beforeEach(() => {
    vi.useFakeTimers();
    soLanDo = 0;
    ls = lichSuMoi(duAnThu());
    bo = taoBoDucking({
      layLs: () => ls,
      // Như React: ghi xong thì effect gọi lại khiDoi với chính trạng thái vừa ghi.
      ghiLs: (x) => { ls = x; queueMicrotask(() => bo.khiDoi(x)); },
      conMo: () => true,
      doLoi: async (d) => { soLanDo += 1; return loiCua(d); },
    });
    bo.khiDoi(ls); // lần nạp
  });
  afterEach(() => { vi.useRealTimers(); });

  const batDucking = () => lam({ loai: 'duckingNhac', loi: loiCua(ls.hienTai), ...CFG });

  it('đổi chỗ khối có lời ⇒ đường ducking mới bám đúng lời mới; gộp vào CÙNG bước ⌘Z', async () => {
    batDucking();
    expect(dbHl(ls.hienTai, 6)).toBeCloseTo(-10, 1); // lời đang ở 4–8 s
    expect(dbHl(ls.hienTai, 2)).toBeCloseTo(0, 1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(soLanDo).toBe(0); // bật ducking không tự kích (chữ ký đầu vào không đổi)

    const soBuoc = ls.truoc.length;
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 0 }); // khối lời lên đầu: 0–4 s
    expect(dbHl(ls.hienTai, 6)).toBeCloseTo(-10, 1); // chưa chạy lại: đường cũ (sai chỗ)
    await vi.advanceTimersByTimeAsync(799);
    expect(soLanDo).toBe(0); // debounce 800 ms
    await vi.advanceTimersByTimeAsync(10);
    expect(soLanDo).toBe(1);
    expect(dbHl(ls.hienTai, 2)).toBeCloseTo(-10, 1); // bám lời mới
    expect(dbHl(ls.hienTai, 6)).toBeCloseTo(0, 1);
    expect(dbHl(ls.hienTai, 11)).toBeCloseTo(0, 1);
    expect(ls.truoc.length).toBe(soBuoc + 1); // thao tác + ducking = MỘT bước
    hoan(); // một ⌘Z bỏ cả hai
    expect(ls.hienTai.chuoi[1].id).toBe('noi');
    expect(dbHl(ls.hienTai, 6)).toBeCloseTo(-10, 1);
    await vi.advanceTimersByTimeAsync(3000);
    expect(soLanDo).toBe(1); // hoàn tác không chạy
    expect(ls.sau.length).toBe(1); // ngăn làm lại còn nguyên
    lai();
    expect(dbHl(ls.hienTai, 2)).toBeCloseTo(-10, 1); // làm lại có luôn ducking đã gộp
    await vi.advanceTimersByTimeAsync(3000);
    expect(soLanDo).toBe(1);
  });

  it('ducking đang TẮT ⇒ không chạy (kể cả còn kfTuDong cũ không cấu hình)', async () => {
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 0 });
    await vi.advanceTimersByTimeAsync(3000);
    expect(soLanDo).toBe(0);
    batDucking();
    lam({ loai: 'duckingNhac', tat: true });
    expect(ls.hienTai.amThanh.ducking).toBeUndefined();
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 2 });
    await vi.advanceTimersByTimeAsync(3000);
    expect(soLanDo).toBe(0);
    expect(ls.hienTai.amPhu[0].kfTuDong).toBeUndefined();
    expect(bo.soLanChay()).toBe(0);
  });

  it('không lặp vô hạn: lần ghi của chính ducking không kích lại; chữ ký đầu vào không đổi; chạy lại trên kết quả = không ghi', async () => {
    batDucking();
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 2 });
    await vi.advanceTimersByTimeAsync(900);
    expect(bo.soLanChay()).toBe(1);
    const sau = ls.hienTai;
    expect(bo.dangCho()).toBe(false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(soLanDo).toBe(1);
    expect(bo.soLanChay()).toBe(1);
    expect(ls.hienTai).toBe(sau);
    // Chữ ký bỏ qua đúng những gì ducking ghi:
    const truocDuck = ls.truoc[ls.truoc.length - 1];
    expect(chuKyGiong(sau)).toBe(chuKyGiong(apDung(sau, { loai: 'duckingNhac', tat: true }).duAn));
    expect(chuKyNhac(sau)).toBe(chuKyNhac(apDung(sau, { loai: 'duckingNhac', tat: true }).duAn));
    expect(chayLaiDucking(sau, loiCua(sau))).toBeNull();
    expect(truocDuck).not.toBe(sau);
  });

  it('dồn nhiều thao tác trong 800 ms ⇒ chạy MỘT lần; chỉ dời nhạc ⇒ dùng lại đoạn lời đã đo (không đo lại); sửa hình không chạy', async () => {
    batDucking();
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 0 });
    await vi.advanceTimersByTimeAsync(300);
    lam({ loai: 'suaClip', id: 'c3', b: 25 });
    await vi.advanceTimersByTimeAsync(300);
    lam({ loai: 'suaClip', id: 'c3', b: 24 });
    await vi.advanceTimersByTimeAsync(900);
    expect(soLanDo).toBe(1);
    expect(bo.soLanChay()).toBe(1);

    lam({ loai: 'suaAmPhu', id: ls.hienTai.amPhu[0].id, thayDoi: { batDau: 1, ketThuc: 12 } });
    await vi.advanceTimersByTimeAsync(900);
    expect(soLanDo).toBe(1); // lời không đổi ⇒ không đo lại
    expect(bo.soLanChay()).toBe(2);
    expect(dbHl(ls.hienTai, 2)).toBeCloseTo(-10, 1); // đường tính lại theo vị trí mới của khối nhạc (kfTuDong tương đối batDau)
    expect(dbHl(ls.hienTai, 6)).toBeCloseTo(0, 1);

    lam({ loai: 'datLook', thayDoi: { sang: 0.2 } as never, clip: 'c1' });
    await vi.advanceTimersByTimeAsync(3000);
    expect(soLanDo).toBe(1);
    expect(bo.soLanChay()).toBe(2);
  });

  it('đang đo thì đổi tiếp ⇒ bỏ kết quả cũ, chỉ ghi kết quả của trạng thái cuối', async () => {
    let tha: (() => void) | null = null;
    bo = taoBoDucking({
      layLs: () => ls, ghiLs: (x) => { ls = x; queueMicrotask(() => bo.khiDoi(x)); }, conMo: () => true,
      doLoi: (d) => new Promise((ok) => { soLanDo += 1; const r = loiCua(d); tha = () => ok(r); }),
    });
    bo.khiDoi(ls);
    batDucking();
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 0 });
    await vi.advanceTimersByTimeAsync(900); // bắt đầu đo trạng thái A
    expect(soLanDo).toBe(1);
    const thaA = tha!;
    lam({ loai: 'doiThuTuClip', id: 'noi', viTri: 2 }); // đổi tiếp khi đang đo
    thaA();
    await vi.advanceTimersByTimeAsync(0);
    expect(bo.soLanChay()).toBe(0); // kết quả A bị bỏ
    await vi.advanceTimersByTimeAsync(900);
    tha!();
    await vi.advanceTimersByTimeAsync(0);
    expect(bo.soLanChay()).toBe(1);
    expect(dbHl(ls.hienTai, 11)).toBeCloseTo(-10, 1); // lời ở 8–12 s
    expect(dbHl(ls.hienTai, 2)).toBeCloseTo(0, 1);
  });
});
