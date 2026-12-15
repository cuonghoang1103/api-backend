import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import type { MucKho } from './kho';
import { apDung } from './lenh';
import { bieuThucKf, dbTaiKf, kfHieuLuc, type DiemAm } from './mixer';
import {
  AM_TAN_SO, deXuatSfx, doanLoiTuDoAm, duongDucking, DUCKING_MAC_DINH, kfDucking, loaiSfxChuyen, phanTichSfx, timChoSfx, type ChiMucSfx,
} from './amTuDong';

/** Tiếng giả: im `im` giây rồi một bao tam giác (lên `len` giây, xuống `xuong` giây) của nhiễu trắng, cộng nền ồn `nen` (biên độ). */
function sfxGia(im: number, len: number, xuong: number, nen = 0, seed = 3): Float32Array {
  const sr = AM_TAN_SO;
  const x = new Float32Array(Math.round((im + len + xuong + 0.05) * sr));
  let r = seed;
  for (let i = 0; i < x.length; i += 1) {
    r = (r * 1103515245 + 12345) & 0x7fffffff;
    const n = (r / 0x7fffffff) * 2 - 1;
    const t = i / sr - im;
    const bao = t < 0 ? 0 : t < len ? t / len : t < len + xuong ? 1 - (t - len) / xuong : 0;
    x[i] = 0.8 * bao * n + nen * n;
  }
  return x;
}

function duAnThu(): DuAn {
  const d = duAnMoi(100);
  return chuanHoaDuAn({
    ...d,
    chuoi: [
      { id: 'c1', nguon: '', a: 0, b: 4, amLuong: 1, tat: false },
      { id: 'c2', nguon: '', a: 10, b: 14, amLuong: 1, tat: false, chuyen: { kieu: 'whip-trai', dai: 0.4 } },
      { id: 'c3', nguon: '', a: 20, b: 26, amLuong: 1, tat: false, chuyen: { kieu: 'zoom', dai: 0.5 } },
      { id: 'c4', nguon: '', a: 30, b: 36, amLuong: 1, tat: false, chuyen: { kieu: 'xfade:slideleft', dai: 0.5 } },
      { id: 'c5', nguon: '', a: 40, b: 44, amLuong: 1, tat: false, chuyen: { kieu: 'mo', dai: 0.5 } },
    ],
    hieuUngNhip: { theo: 'downbeat', punch: 0.5, rung: 0, chop: 0, rgb: 0 },
    danhDau: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((t) => ({ t, loai: 'downbeat', ten: '' })),
    lop: [
      { id: 'l1', loai: 'chu', ten: 'Tiêu đề', noiDung: 'DOCKER LÀ GÌ', batDau: 6, ketThuc: 9, x: 0.5, y: 0.5, rong: 0.5, doMo: 1, xoay: 0, an: false, co: 140 },
      { id: 'l2', loai: 'nhan', ten: 'Nhãn', kyTu: '🔥', batDau: 15, ketThuc: 17, x: 0.5, y: 0.5, rong: 0.2, doMo: 1, xoay: 0, an: false, co: 120 },
      { id: 'l3', loai: 'hinh', ten: 'Mũi tên', kieu: 'mui-ten', batDau: 18.5, ketThuc: 20, x: 0.5, y: 0.5, rong: 0.2, doMo: 1, xoay: 0, an: false },
    ],
  }, 100);
}

const mucSfx = (nhom: string, ten: string, thoiLuong: number, cc0 = true): MucKho => ({
  id: `hieu-ung-am-thanh/${nhom}/${ten}`, loai: 'hieu-ung-am-thanh', nhom, ten, tenVi: ten, the: [], duongDan: `am-thanh/hieu-ung/${nhom}/${ten}.wav`,
  nguon: '', giayPhep: cc0 ? 'CC0-1.0' : 'LicenseRef-Mixkit-SFX-Free', yeuCauGhiNguon: false, cauGhiNguon: null, duocDongGoiVaoApp: cc0, choPhepPhanPhoiLai: cc0, thoiLuong, doLonLUFS: -18,
});
const KHO: MucKho[] = [
  ...[0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1].map((x, i) => mucSfx('whoosh', `vut-${i}`, x)),
  mucSfx('whoosh', 'vut-dai', 6.3, false),
  ...[0.8, 1.1, 1.4, 2.0].map((x, i) => mucSfx('impact', `dap-${i}`, x)),
  ...[1.1, 1.8, 2.7].map((x, i) => mucSfx('riser', `rise-${i}`, x)),
  ...[0.12, 0.15, 0.2].map((x, i) => mucSfx('pop', `pop-${i}`, x)),
  ...[0.06, 0.1].map((x, i) => mucSfx('click', `click-${i}`, x)),
  mucSfx('meme-boom', 'boom', 1),
];

describe('K5 — phân tích tệp SFX', () => {
  it('whoosh: đỉnh đúng giữa bao (±20 ms), khởi âm trước đỉnh', () => {
    const c = phanTichSfx(sfxGia(0.05, 0.35, 0.3));
    expect(Math.abs(c.dinh - 0.4)).toBeLessThan(0.02);
    expect(c.dau).toBeLessThan(c.dinh);
    expect(c.duoi).toBeGreaterThan(c.dinh);
    expect(c.sach).toBeGreaterThan(0.7);
  });
  it('impact: đỉnh ngay đầu; tiếng có nền ồn bị chấm kém sạch hơn', () => {
    const sach = phanTichSfx(sfxGia(0, 0.005, 0.8));
    expect(sach.dinh).toBeLessThan(0.03);
    const ban = phanTichSfx(sfxGia(0, 0.005, 0.8, 0.03));
    expect(ban.sach).toBeLessThan(sach.sach - 0.2);
    expect(ban.san).toBeGreaterThan(sach.san);
  });
});

describe('K5 — tìm chỗ cần SFX', () => {
  it('loại chuyển cảnh', () => {
    expect(loaiSfxChuyen('whip-phai')).toBe('whoosh');
    expect(loaiSfxChuyen('zoom')).toBe('whoosh');
    expect(loaiSfxChuyen('xfade:slideup')).toBe('whoosh');
    expect(loaiSfxChuyen('glitch')).toBe('glitch');
    expect(loaiSfxChuyen('mo')).toBe('mem');
    expect(loaiSfxChuyen('xfade:khongco!')).toBeNull();
  });
  it('3 chuyển cảnh mạnh ⇒ 3 whoosh ĐÚNG điểm cắt; punch giãn cách; chữ to ⇒ impact + riser; nhãn ⇒ pop; hình ⇒ click', () => {
    const cho = timChoSfx(duAnThu(), 2);
    const w = cho.filter((x) => x.loai === 'whoosh');
    expect(w.map((x) => x.t)).toEqual([4, 8, 14]);
    const imp = cho.filter((x) => x.loai === 'impact').map((x) => x.t);
    expect(imp).toContain(6);
    // punch mỗi phách mạnh (1,3,5…) nhưng giãn ≥ 6 s ở mức vừa, không sát whoosh / impact chữ dưới 0,75 s
    const punch = cho.filter((x) => x.nguon === 'hieuUngNhip').map((x) => x.t);
    for (let i = 1; i < punch.length; i += 1) expect(punch[i] - punch[i - 1]).toBeGreaterThanOrEqual(6);
    expect(cho.find((x) => x.loai === 'riser')?.t).toBe(6);
    expect(cho.find((x) => x.loai === 'pop')?.t).toBe(15);
    expect(cho.find((x) => x.loai === 'click')?.t).toBe(18.5);
    // chuyển cảnh "mờ chéo" chỉ có ở mức nhiều
    expect(timChoSfx(duAnThu(), 3).filter((x) => x.loai === 'whoosh').map((x) => x.t)).toContain(20);
  });
  it('chỗ đã có SFX người dùng tự đặt ⇒ bỏ qua', () => {
    const d = duAnThu();
    const d2 = apDung(d, { loai: 'themAmPhu', khoId: 'x', tep: 'am-thanh/x.wav', kieu: 'sfx', batDau: 8.1, thoiLuongTep: 1 }).duAn;
    expect(timChoSfx(d2, 2).filter((x) => x.loai === 'whoosh').map((x) => x.t)).toEqual([4, 14]);
  });
});

describe('K5 — chọn tệp + đặt đỉnh', () => {
  const chiMuc: Record<string, ChiMucSfx> = Object.fromEntries(KHO.map((m) => [m.duongDan!, { dai: m.thoiLuong!, dinh: m.nhom === 'whoosh' ? m.thoiLuong! * 0.5 : m.nhom === 'riser' ? m.thoiLuong! - 0.1 : 0.01, dau: 0, duoi: m.thoiLuong!, san: -60, sach: 0.9, sang: 3000 }]));
  it('đỉnh của tệp rơi ĐÚNG điểm cắt; không meme, không tệp quá dài', () => {
    const ds = deXuatSfx(duAnThu(), KHO, chiMuc, { seed: 5 });
    expect(ds.length).toBeGreaterThan(6);
    for (const x of ds) {
      const dinhTL = x.batDau + x.dinh - x.a;
      expect(Math.abs(dinhTL - x.t)).toBeLessThan(0.002);
      expect(x.tep).not.toMatch(/meme|vut-dai/);
      expect(x.ketThuc).toBeLessThanOrEqual(24);
    }
    const riser = ds.find((x) => x.loai === 'riser')!;
    expect(riser.batDau + riser.thoiLuongTep - 0.1 - riser.a).toBeCloseTo(6, 2);
    expect(riser.moVao).toBeGreaterThan(0);
  });
  it('tất định theo seed, seed khác ⇒ biến thể khác; một tệp không lặp trong 6 s', () => {
    const a = deXuatSfx(duAnThu(), KHO, chiMuc, { seed: 5 });
    expect(deXuatSfx(duAnThu(), KHO, chiMuc, { seed: 5 })).toEqual(a);
    const khac = [1, 2, 3, 4, 6, 7].some((s) => JSON.stringify(deXuatSfx(duAnThu(), KHO, chiMuc, { seed: s }).map((x) => x.tep)) !== JSON.stringify(a.map((x) => x.tep)));
    expect(khac).toBe(true);
    for (const x of a) for (const y of a) if (x !== y && x.tep === y.tep) expect(Math.abs(x.t - y.t)).toBeGreaterThanOrEqual(6);
  });
  it('lệnh sfxTuDong: một bước, kênh sfx, chạy lại thay SFX tự động cũ, giữ SFX tự đặt', () => {
    let d = apDung(duAnThu(), { loai: 'themAmPhu', khoId: 'x', tep: 'am-thanh/x.wav', kieu: 'sfx', batDau: 30, thoiLuongTep: 1 }).duAn;
    const ds = deXuatSfx(d, KHO, chiMuc, { seed: 5 });
    d = apDung(d, { loai: 'sfxTuDong', dat: ds }).duAn;
    expect(d.amPhu.filter((x) => x.id.startsWith('tdsfx'))).toHaveLength(ds.length);
    expect(d.amPhu.every((x) => x.kieu === 'sfx')).toBe(true);
    const lan2 = apDung(d, { loai: 'sfxTuDong', dat: ds.slice(0, 2) }).duAn;
    expect(lan2.amPhu.filter((x) => x.id.startsWith('tdsfx'))).toHaveLength(2);
    expect(lan2.amPhu.some((x) => x.id === 'am1')).toBe(true);
    const a0 = lan2.amPhu.find((x) => x.id === 'tdsfx1')!;
    expect(a0.a).toBe(ds[0].a);
  });
});

describe('K5 — ducking keyframe', () => {
  const cfg = { ...DUCKING_MAC_DINH, muc: -12, tanCong: 250, nha: 600, sfx: -4 };
  it('hạ đúng muc dB khi có lời, xuống XONG đúng lúc lời bắt đầu, lên lại sau nha', () => {
    const k = duongDucking([[2, 5], [9, 11]], [], cfg, 20);
    expect(dbTaiKf(k, 1.7)).toBeCloseTo(0, 1);
    expect(dbTaiKf(k, 1.875)).toBeCloseTo(-6, 1);
    expect(dbTaiKf(k, 2)).toBeCloseTo(-12, 1);
    expect(dbTaiKf(k, 3.5)).toBeCloseTo(-12, 1);
    expect(dbTaiKf(k, 5.3)).toBeCloseTo(-6, 1);
    expect(dbTaiKf(k, 5.6)).toBeCloseTo(0, 1);
    expect(dbTaiKf(k, 7)).toBeCloseTo(0, 1);
  });
  it('SFX lớn hạ thêm; khe ngắn giữa hai câu được gộp (không bơm)', () => {
    const k = duongDucking([[2, 5], [5.5, 8]], [[6, 7]], cfg, 20);
    expect(dbTaiKf(k, 5.25)).toBeCloseTo(-12, 1);
    expect(dbTaiKf(k, 6.5)).toBeCloseTo(-16, 1);
    expect(dbTaiKf(k, 12)).toBeCloseTo(0, 1);
  });
  it('kfDucking dời theo khối + lệnh duckingNhac tắt sidechain cũ, tat thì trả lại', () => {
    const k = duongDucking([[2, 5]], [], cfg, 20);
    const kf = kfDucking(k, { batDau: 1, ketThuc: 21 })!;
    expect(dbTaiKf(kf, 2.5)).toBeCloseTo(-12, 1);
    expect(dbTaiKf(kf, 0)).toBeCloseTo(0, 1);
    let d = apDung(duAnThu(), { loai: 'themAmPhu', khoId: 'n', tep: 'am-thanh/nhac/n.mp3', kieu: 'nhac', batDau: 0, ketThuc: 24, thoiLuongTep: 60 }).duAn;
    d = apDung(d, { loai: 'duckingNhac', loi: [[2, 5]], muc: -10 }).duAn;
    expect(d.amThanh.giamNhacKhiNoi).toBe(false);
    expect(dbTaiKf(d.amPhu[0].kfTuDong, 3)).toBeCloseTo(-10, 1);
    expect(d.amPhu[0].kfAm).toBeUndefined();
    d = apDung(d, { loai: 'duckingNhac', tat: true }).duAn;
    expect(d.amThanh.giamNhacKhiNoi).toBe(true);
    expect(d.amPhu[0].kfTuDong).toBeUndefined();
  });
  it('đoạn có lời từ độ to tức thời (khối 0,1 s)', () => {
    const v: Array<number | null> = Array.from({ length: 100 }, (_, i) => (i >= 20 && i < 50 ? -20 : i >= 70 && i < 80 ? -22 : null));
    const ds = doanLoiTuDoAm(v, 0.1);
    expect(ds).toHaveLength(2);
    expect(ds[0][0]).toBeCloseTo(2.0, 1);
    expect(ds[0][1]).toBeCloseTo(4.7, 1);
  });
});

describe('K5 — punch không dính chuyển cảnh', () => {
  it('mốc punch cách whoosh / impact chữ < 0,75 s hoặc sát đầu / cuối ⇒ bỏ', () => {
    const d = { ...duAnThu(), danhDau: [0.2, 4.3, 6.5, 10.9, 23.5].map((t) => ({ t, loai: 'downbeat' as const, ten: '' })) };
    const punch = timChoSfx(d, 3).filter((x) => x.nguon === 'hieuUngNhip').map((x) => x.t);
    expect(punch).toEqual([10.9]);
  });
});

describe('K5 — ducking tự động không đè keyframe tay', () => {
  const nen = () => apDung(duAnThu(), { loai: 'themAmPhu', khoId: 'n', tep: 'am-thanh/nhac/n.mp3', kieu: 'nhac', batDau: 0, ketThuc: 24, thoiLuongTep: 60 }).duAn;
  const TAY: DiemAm[] = [[0, -60], [1, 0], [10, 0], [12, -6], [20, -6]]; // fade-in tay + hạ tay 6 dB từ giây 12
  const datTay = (d: DuAn) => apDung(d, { loai: 'datKeyframeAm', id: d.amPhu[0].id, diem: TAY }).duAn;

  it('tay + tự động → chạy lại ducking → keyframe tay còn nguyên; mức thực = tay + ducking (cộng dB)', () => {
    let d = datTay(nen());
    d = apDung(d, { loai: 'duckingNhac', loi: [[2, 5]], muc: -10 }).duAn;
    expect(d.amPhu[0].kfAm).toEqual(TAY);
    d = apDung(d, { loai: 'duckingNhac', loi: [[13, 16]], muc: -8 }).duAn; // chạy lại, cấu hình khác
    expect(d.amPhu[0].kfAm).toEqual(TAY);
    const hl = kfHieuLuc(d.amPhu[0])!;
    expect(dbTaiKf(hl, 3)).toBeCloseTo(0, 1); // đoạn lời cũ đã bị thay, không còn hạ
    expect(dbTaiKf(hl, 14)).toBeCloseTo(-14, 1); // −6 tay + −8 ducking
    expect(dbTaiKf(hl, 0.5)).toBeCloseTo(-30, 1); // fade-in tay giữ nguyên
  });
  it('tắt ducking → chỉ còn keyframe tay', () => {
    let d = apDung(datTay(nen()), { loai: 'duckingNhac', loi: [[2, 5]] }).duAn;
    d = apDung(d, { loai: 'duckingNhac', tat: true }).duAn;
    expect(d.amPhu[0].kfAm).toEqual(TAY);
    expect(d.amPhu[0].kfTuDong).toBeUndefined();
    expect(kfHieuLuc(d.amPhu[0])).toEqual(TAY);
  });
  it('dự án cũ (chỉ kfAm, không cờ) ⇒ coi là tay: ducking không xoá; chuanHoaDuAn giữ kfTuDong', () => {
    const d = apDung(datTay(nen()), { loai: 'duckingNhac', loi: [[2, 5]] }).duAn;
    const lai = chuanHoaDuAn(JSON.parse(JSON.stringify(d)));
    expect(lai.amPhu[0].kfTuDong).toEqual(d.amPhu[0].kfTuDong);
    expect(lai.amPhu[0].kfAm).toEqual(TAY);
  });
  it('xem trước = bản xuất: cùng kfHieuLuc; biểu thức ffmpeg khớp dbTaiKf tại mọi mốc', () => {
    const d = apDung(datTay(nen()), { loai: 'duckingNhac', loi: [[2, 5], [13, 16]] }).duAn;
    const hl = kfHieuLuc(d.amPhu[0])!;
    expect(kfHieuLuc(d.amPhu[0])).toBe(hl); // nhớ theo đối tượng
    const e = bieuThucKf(hl)!;
    for (const t of [0, 0.5, 1.9, 2, 3, 5.3, 12.5, 14, 16.4, 23]) {
      // eslint-disable-next-line no-new-func
      const f = new Function('t', 'pow', 'clip', `return ${e.replace(/\\,/g, ',')};`) as (t: number, p: typeof Math.pow, c: (x: number, a: number, b: number) => number) => number;
      expect(20 * Math.log10(f(t, Math.pow, (x, a, b) => Math.min(b, Math.max(a, x))))).toBeCloseTo(dbTaiKf(hl, t), 1);
    }
  });
});
