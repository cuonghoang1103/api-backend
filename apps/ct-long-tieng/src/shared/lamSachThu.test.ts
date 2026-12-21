import { describe, expect, it } from 'vitest';
import {
  chuanHoaLamSach, chuoiLamSach, coLamSach, deXuatLamSach, docHoSoOn, doanDoNenAB, LS_MAC_DINH, mucTrongDoan, timDoanIm, TRE_AFFTDN, uocLuongRt60, type LamSachThu,
} from './lamSachThu';
import { apDung } from './lenh';
import { chuanHoaDuAn, duAnMoi } from './duAn';
import { dungLenhXuat } from './lenhXuat';

const HO_SO = [17.98, 14.94, 12.45, 10.41, 8.7, 7.19, 5.7, 4.04, 2.01, -0.62, -4.11, -8.74, -14.8, -22.62, -24];
const bat = (x: Partial<LamSachThu> = {}): LamSachThu => ({ ...LS_MAC_DINH, bat: true, ...x });

describe('chuanHoaLamSach', () => {
  it('nhận dạng rút gọn ("vua" / false / tên preset), giữ mặc định cho phần thiếu', () => {
    const c = chuanHoaLamSach({ bat: true, khuOn: 'manh', khuVang: 'nhe', tho: false, eq: 'mic-laptop', nen: { muc: 'nhe' } })!;
    expect(c.khuOn).toEqual({ bat: true, muc: 'manh' });
    expect(c.khuVang).toEqual({ bat: true, muc: 'nhe' });
    expect(c.tho.bat).toBe(false);
    expect(c.eq).toEqual({ bat: true, preset: 'mic-laptop' });
    expect(c.nen).toEqual({ bat: true, muc: 'nhe' });
  });
  it('hồ sơ ồn phải đủ 15 số; null xoá; rác ⇒ undefined', () => {
    expect(chuanHoaLamSach({ hoSo: HO_SO })!.hoSo).toHaveLength(15);
    expect(chuanHoaLamSach({ hoSo: [1, 2, 3] })!.hoSo).toBeUndefined();
    expect(chuanHoaLamSach({ hoSo: null }, { ...LS_MAC_DINH, hoSo: HO_SO })!.hoSo).toBeUndefined();
    expect(chuanHoaLamSach({ khuOn: 'xyz' })!.khuOn).toEqual(LS_MAC_DINH.khuOn);
    expect(chuanHoaLamSach('rác')).toBeUndefined();
  });
});

describe('chuoiLamSach', () => {
  it('tắt / không bước nào ⇒ null', () => {
    expect(chuoiLamSach(LS_MAC_DINH, 10)).toBeNull();
    expect(chuoiLamSach(bat({ khuOn: { bat: false, muc: 'vua' }, eq: { bat: false, preset: 'nam' }, nen: { bat: false, muc: 'vua' } }), 10)).toBeNull();
    expect(coLamSach(bat())).toBe(true);
  });
  it('khử ồn có hồ sơ ⇒ afftdn nt=c + bn 15 dải + xén bù trễ + đệm lại đủ dài', () => {
    const s = chuoiLamSach(bat({ hoSo: HO_SO, eq: { bat: false, preset: 'nam' }, nen: { bat: false, muc: 'vua' } }), 12.5)!;
    expect(s).toMatch(/^highpass=f=60,afftdn=nt=c:bn=17\.98\|14\.94(\|[-\d.]+){13}:nr=18:rf=-80,/);
    expect(s).toContain(`atrim=start_sample=${TRE_AFFTDN}`);
    expect(s.endsWith('apad=whole_dur=12.5')).toBe(true);
  });
  it('có hồ sơ + sàn đo ⇒ đặt nf = sàn (bn là hình phổ tương đối quanh nf); sàn ngoài dải afftdn ⇒ kẹp −80…−20', () => {
    expect(chuoiLamSach(bat({ hoSo: HO_SO, nenDb: -30.8 }), 5)).toMatch(/afftdn=nt=c:bn=[-\d.|]+:nr=18:rf=-80:nf=-30\.8,/);
    expect(chuoiLamSach(bat({ hoSo: HO_SO, nenDb: -12 }), 5)).toContain(':rf=-80:nf=-20,');
    expect(chuoiLamSach(bat({ hoSo: HO_SO, nenDb: -95 }), 5)).toContain(':rf=-80:nf=-80,');
  });
  it('không có hồ sơ ⇒ afftdn bám ồn theo sàn đo được', () => {
    expect(chuoiLamSach(bat({ nenDb: -52 }), 5)).toContain('afftdn=nr=18:nf=-49:tn=1');
  });
  it('khử vang: cổng phổ, ngưỡng theo mức lời, xén bù w·0,75', () => {
    const a = chuoiLamSach(bat({ khuOn: { bat: false, muc: 'vua' }, khuVang: { bat: true, muc: 'vua' }, mucLoi: -22 }), 5)!;
    expect(a).toContain("afftfilt=win_size=2048:overlap=0.75:real='re*max(0.15\\,min(1\\,pow(hypot(re\\,im)/0.3\\,0.5)))'");
    expect(a).toContain('atrim=start_sample=1536');
    const b = chuoiLamSach(bat({ khuOn: { bat: false, muc: 'vua' }, khuVang: { bat: true, muc: 'vua' }, mucLoi: -32 }), 5)!;
    expect(b).toContain('/0.09487'); // −10 dB ⇒ ngưỡng × 0,316
  });
  it('thứ tự: khử ồn → khử vang → cổng thở → EQ → nén', () => {
    const s = chuoiLamSach(bat({ khuVang: { bat: true, muc: 'nhe' }, tho: { bat: true, muc: 'vua' } }), 5)!;
    const vt = ['afftdn', 'afftfilt', 'agate', 'equalizer', 'acompressor', 'speechnorm', 'apad'].map((k) => s.indexOf(k));
    expect(vt.every((x) => x >= 0)).toBe(true);
    expect([...vt].sort((x, y) => x - y)).toEqual(vt);
  });
});

describe('docHoSoOn', () => {
  it('đọc dòng bn= cuối cùng afftdn in ra', () => {
    const log = '[afftdn @ 0x1] bn=17.840514 14.890975 12.454355 10.443225 8.746197 7.227927 5.729115 4.066503 2.032878 -0.602931 -4.096053 -8.725570 -14.794525 -22.629915 -24.000000\n';
    expect(docHoSoOn(log)).toEqual([17.84, 14.89, 12.45, 10.44, 8.75, 7.23, 5.73, 4.07, 2.03, -0.6, -4.1, -8.73, -14.79, -22.63, -24]);
    expect(docHoSoOn('không có')).toBeNull();
  });
});

describe('uocLuongRt60 + timDoanIm', () => {
  /** Bao giả: âm tiết 0 dB rồi tắt dần theo RT60 cho trước xuống sàn −70 dB. */
  const bao = (rt: number, n = 12) => {
    const e: number[] = [];
    for (let k = 0; k < n; k += 1) {
      for (let i = 0; i < 15; i += 1) e.push(-3 + Math.sin(i) * 0.5);
      for (let i = 1; i <= 80; i += 1) e.push(Math.max(-70, -6 - (60 / rt) * i * 0.01));
    }
    return e;
  };
  it('RT60 0,4 / 0,8 s ⇒ ước lượng đúng ±15 %', () => {
    expect(uocLuongRt60(bao(0.4))!).toBeGreaterThan(0.34);
    expect(uocLuongRt60(bao(0.4))!).toBeLessThan(0.46);
    expect(uocLuongRt60(bao(0.8))!).toBeGreaterThan(0.68);
    expect(uocLuongRt60(bao(0.8))!).toBeLessThan(0.92);
    expect(uocLuongRt60([1, 2, 3])).toBeNull();
  });
  it('đoạn im có ồn dài nhất, bỏ im tuyệt đối', () => {
    const e = [...Array(20).fill(-20), ...Array(30).fill(-55), ...Array(10).fill(-20), ...Array(40).fill(-120), ...Array(10).fill(-20)];
    const r = timDoanIm(e, 0.05)!;
    expect(r.a).toBeGreaterThanOrEqual(1);
    expect(r.b).toBeLessThanOrEqual(2.5);
    expect(r.nenDb).toBeCloseTo(-55, 0);
    expect(timDoanIm(Array(100).fill(-120), 0.05)).toBeNull();
  });
});

describe('deXuatLamSach', () => {
  it('ồn nhiều + vang ⇒ khử ồn mạnh, khử vang mạnh; sạch + khô ⇒ không khử', () => {
    const a = deXuatLamSach({ lufs: -22, nenDb: -45, dinhDb: -3, rt60: 0.95, hoSo: HO_SO });
    expect(deXuatLamSach({ lufs: -22, nenDb: -60, dinhDb: -3, rt60: 0.85 }).cauHinh.khuVang).toEqual({ bat: true, muc: 'vua' });
    expect(a.cauHinh.khuOn).toEqual({ bat: true, muc: 'manh' });
    expect(a.cauHinh.khuVang).toEqual({ bat: true, muc: 'manh' });
    expect(a.cauHinh.hoSo).toHaveLength(15);
    expect(a.cauHinh.mucLoi).toBe(-22);
    const b = deXuatLamSach({ lufs: -18, nenDb: -70, dinhDb: -2, rt60: 0.33 });
    expect(b.cauHinh.khuOn.bat).toBe(false);
    expect(b.cauHinh.khuVang.bat).toBe(false);
    expect(b.lyDo.join(' ')).toMatch(/phòng khô/);
  });
});

describe('lệnh datAmThanh.lamSach + bản xuất', () => {
  const d0 = chuanHoaDuAn({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }] }, 10);
  it('gộp đè lên cấu hình đang có, null bỏ; qua chuẩn hoá dự án', () => {
    const r1 = apDung(d0, { loai: 'datAmThanh', lamSach: { bat: true, khuVang: 'vua', hoSo: HO_SO } }, 10);
    expect(r1.loi).toBeUndefined();
    expect(r1.duAn.amThanh.lamSach!.khuVang).toEqual({ bat: true, muc: 'vua' });
    expect(r1.duAn.amThanh.lamSach!.khuOn).toEqual(LS_MAC_DINH.khuOn);
    const r2 = apDung(r1.duAn, { loai: 'datAmThanh', lamSach: { eq: 'nu' } }, 10);
    expect(r2.duAn.amThanh.lamSach!.khuVang.bat).toBe(true);
    expect(r2.duAn.amThanh.lamSach!.eq.preset).toBe('nu');
    expect(r2.duAn.amThanh.lamSach!.hoSo).toHaveLength(15);
    expect(apDung(r2.duAn, { loai: 'datAmThanh', lamSach: null }, 10).duAn.amThanh.lamSach).toBeUndefined();
  });
  it('bật ⇒ bản xuất dùng đúng chuỗi đã nghe, thay khử ồn / làm rõ cũ', () => {
    const c = bat({ hoSo: HO_SO, mucLoi: -22 });
    const tham = { clip: [{ tep: '/x.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' as const }, thoiLuongNguon: 10 }], amPhu: [], rong: 320, cao: 180, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264' as const, chatLuong: '720p' as const, ra: '/y.mp4' };
    const loc = (xl: object) => { const a = dungLenhXuat({ ...tham, xuLyAm: { khuNhieu: true, giamNhacKhiNoi: false, lufs: -14, lamRoGiong: true, ...xl } }); return a[a.indexOf('-filter_complex') + 1]; };
    const coSach = loc({ lamSach: c });
    expect(coSach).toContain(`[ac]${chuoiLamSach(c, 10)}[acs]`);
    expect(coSach).not.toContain('afftdn=nr=12');
    expect(coSach).not.toContain('speechnorm=e=4');
    expect(coSach).toContain('[acs]loudnorm=I=-14');
    const cu = loc({ lamSach: { ...c, bat: false } });
    expect(cu).toContain('afftdn=nr=12');
    expect(cu).toContain('speechnorm=e=4');
  });
});

describe('đo nền A/B trong cùng một đoạn (AB10PV2112)', () => {
  const H = 0.05;
  it('mucTrongDoan: trung bình NĂNG LƯỢNG (không phải trung bình dB), đoạn rỗng ⇒ null', () => {
    expect(mucTrongDoan([-40, -40, -40, -40], H, 0, 0.2)).toBe(-40);
    expect(mucTrongDoan([-40, -120, -40, -120], H, 0, 0.2)).toBeCloseTo(-43, 0);
    expect(mucTrongDoan([-40], H, 5, 6)).toBeNull();
  });
  it('ưu tiên đoạn im của bước Dò (đổi sang giây trong đoạn nghe thử, kẹp vào đoạn)', () => {
    const e = Array(200).fill(-30);
    expect(doanDoNenAB(e, H, 40, 10, { a: 42, b: 43.5 })).toEqual({ a: 2, b: 3.5, nguon: 'do' });
    expect(doanDoNenAB(e, H, 40, 10, { a: 49.5, b: 52 })).toEqual({ a: 9.5, b: 10, nguon: 'do' });
    // Ngoài đoạn / quá ngắn ⇒ không dùng
    expect(doanDoNenAB(e, H, 40, 10, { a: 10, b: 12 })?.nguon).not.toBe('do');
    expect(doanDoNenAB(e, H, 40, 10, { a: 49.9, b: 52 })?.nguon).not.toBe('do');
  });
  it('không có đoạn Dò: tìm đoạn im có ồn trên bản gốc; im tuyệt đối toàn bộ ⇒ 0,5 s yên nhất', () => {
    const e = [...Array(60).fill(-25), ...Array(20).fill(-62), ...Array(60).fill(-25)];
    const w = doanDoNenAB(e, H, 0, 7)!;
    expect(w.nguon).toBe('tim');
    expect(w.a).toBeGreaterThanOrEqual(3); expect(w.b).toBeLessThanOrEqual(4);
    // Lời có lên xuống (không có đoạn ≥ 0,4 s đều dưới ngưỡng) + 0,5 s im tuyệt đối ⇒ timDoanIm không thấy ⇒ yên nhất.
    const loi = (n: number) => Array.from({ length: n }, (_, i) => (i % 3 === 2 ? -30 : -20));
    const e2 = [...loi(30), ...Array(10).fill(-120), ...loi(30)];
    expect(doanDoNenAB(e2, H, 0, 3.5)).toEqual({ a: 1.5, b: 2, nguon: 'yen-nhat' });
  });
  it('hồi quy: cổng âm làm thêm vài khung im tuyệt đối ⇒ phân vị 10 % "tăng", đo cùng đoạn thì GIẢM', () => {
    // Nguồn sạch: 12 % khung im tuyệt đối, đuôi lời −75, lời −30. Sau cổng: thêm 4 % khung đuôi lời thành im tuyệt đối.
    const A = [...Array(10).fill(-120), ...Array(15).fill(-75), ...Array(75).fill(-30)];
    const B = [...Array(18).fill(-120), ...Array(7).fill(-75), ...Array(75).fill(-30)];
    const p10 = (e: number[]) => { const s = e.filter((v) => v > -110).sort((x, y) => x - y); return s[Math.floor(s.length * 0.1)]; };
    expect(p10(B)).toBeGreaterThan(p10(A)); // thước cũ: "nền tăng" (−75 → −30)
    const w = doanDoNenAB(A, H, 0, 5, { a: 0, b: 1 })!;
    expect(mucTrongDoan(B, H, w.a, w.b)!).toBeLessThan(mucTrongDoan(A, H, w.a, w.b)!);
  });
});
