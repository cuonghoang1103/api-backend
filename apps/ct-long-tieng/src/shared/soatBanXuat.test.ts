import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { tongDaiChuoi } from './chuoi';
import {
  dayVaoVung, docDongEbur128, docKhoang, docTongEbur128, khoangLangLoi, khoangNguon, lechCauPhuDe, lenhSuaSoat, soat, vungAnToan,
  type DoBanXuat, type DuLieuSoat, type KhungAm,
} from './soatBanXuat';

const LOG_TONG = `[Parsed_ebur128_0 @ 0x1] Summary:

  Integrated loudness:
    I:         -19.3 LUFS
    Threshold: -29.6 LUFS

  Loudness range:
    LRA:         4.2 LU
    Threshold: -39.6 LUFS

  Sample peak:
    Peak:        0.0 dBFS

  True peak:
    Peak:        0.4 dBFS`;

describe('đọc log ffmpeg', () => {
  it('dòng ebur128 + tổng kết', () => {
    const k = docDongEbur128('[Parsed_ebur128_0 @ 0x7] t: 0.399979   TARGET:-23 LUFS    M: -17.7 S:-120.7     I: -17.7 LUFS       LRA:   0.0 LU  SPK:  -3.7  -4.1 dBFS  FTPK:  -3.7  -4.0 dBFS  TPK:  -3.7  -4.0 dBFS');
    expect(k).toEqual({ t: 0.399979, m: -17.7, sp: -3.7, tp: -3.7 });
    expect(docDongEbur128('t: 0.1 TARGET:-23 LUFS M:-120.7 S:-120.7 I: -70.0 LUFS LRA: 0.0 LU SPK: -inf -inf dBFS FTPK: -inf -2.0 dBFS TPK: -1 -1 dBFS')).toEqual({ t: 0.1, m: -120.7, sp: -Infinity, tp: -2 });
    expect(docDongEbur128('size=N/A time=00:00:30.51')).toBeNull();
    expect(docTongEbur128(LOG_TONG)).toEqual({ I: -19.3, lra: 4.2, sp: 0, tp: 0.4 });
  });
  it('silencedetect / blackdetect / freezedetect', () => {
    expect(docKhoang('[silencedetect @ x] silence_start: 3.5\n[silencedetect @ x] silence_end: 6.1 | silence_duration: 2.6\nsilence_start: 9', 'silence', 10)).toEqual([{ a: 3.5, b: 6.1 }, { a: 9, b: 10 }]);
    expect(docKhoang('[blackdetect @ x] black_start:0 black_end:1.2 black_duration:1.2', 'black', 5)).toEqual([{ a: 0, b: 1.2 }]);
    expect(docKhoang('lavfi.freezedetect.freeze_start: 2\nlavfi.freezedetect.freeze_duration: 3\nlavfi.freezedetect.freeze_end: 5', 'freeze', 9)).toEqual([{ a: 2, b: 5 }]);
  });
});

/** Dự án 20 s: một clip, chữ ở mép dưới khung dọc, nhạc to, phụ đề đốt bật. */
function duAnThu(): DuAn {
  let d = duAnMoi(20);
  d = apDung(d, { loai: 'datKhung', khung: '9:16' }, 20).duAn;
  d = apDung(d, { loai: 'themChu', noiDung: 'Cài tòan bộ Dokcer', batDau: 1, ketThuc: 4, kieu: { y: 0.93, co: 60 } }, 20).duAn;
  d = apDung(d, { loai: 'themAmPhu', khoId: 'n1', tep: 'nhac/a.mp3', kieu: 'nhac', batDau: 0, ketThuc: 20, thoiLuongTep: 60, amLuong: 0.8 }, 20).duAn;
  d = apDung(d, { loai: 'datPhuDe', thayDoi: { bat: true } }, 20).duAn;
  d = apDung(d, { loai: 'datAmThanh', giamNhacKhiNoi: false, chuanHoa: false }, 20).duAn;
  return d;
}

const tuThu = () => [
  { a: 0.5, b: 1, w: ' Xin' }, { a: 1, b: 1.5, w: ' chào' }, { a: 1.6, b: 2, w: ' các' }, { a: 2, b: 2.5, w: ' bạn.' },
  // lặng 2,5 → 6
  { a: 6, b: 6.5, w: ' Hôm' }, { a: 6.5, b: 7, w: ' nay' }, { a: 7, b: 8, w: ' học' }, { a: 8, b: 9, w: ' Docker.' },
  { a: 9.2, b: 10, w: ' Bắt' }, { a: 10, b: 11, w: ' đầu' }, { a: 11, b: 12, w: ' nhé.' },
];

/** Bản xuất giả: −20 LUFS, đỉnh vỡ ở 3 s, nhạc gần bằng giọng. */
function doThu(): DoBanXuat {
  const khung: KhungAm[] = [];
  for (let i = 1; i <= 200; i += 1) {
    const t = i / 10;
    const tu = tuThu().some((w) => w.b > t - 0.25 && w.a < t - 0.15);
    khung.push({ t, m: tu ? -18 : -20, tp: Math.abs(t - 3) < 0.05 ? 0.3 : -6, sp: Math.abs(t - 3) < 0.05 ? 0 : -6 });
  }
  return { tep: 'x.mp4', thoiLuong: 20, rong: 1080, cao: 1920, coAm: true, I: -20, lra: 3, tp: 0.3, sp: 0, khung, lang: [], den: [{ a: 15, b: 16 }], dung: [] };
}

describe('soát', () => {
  it('khoảng lặng theo mốc từ, khúc nguồn theo clip', () => {
    expect(khoangLangLoi(tuThu(), 20)).toEqual([{ a: 2.5, b: 6, cho: 'giua' }, { a: 12, b: 20, cho: 'cuoi' }]);
    const d = duAnMoi(30);
    const d2 = apDung(d, { loai: 'catTai', t: 10 }, 30).duAn;
    expect(khoangNguon(d2.chuoi, 8, 12)).toEqual([{ nguon: '', a: 8, b: 10 }, { nguon: '', a: 10, b: 12 }]);
  });
  it('lệch phụ đề: dương = hiện sớm', () => {
    expect(lechCauPhuDe([{ batDau: 5.5, ketThuc: 9, chu: 'Hôm nay học Docker.' }], tuThu())).toEqual([{ t: 5.5, lech: 0.5, chu: 'Hôm nay học Docker.' }]);
  });
  it('vùng an toàn khung dọc + dời hộp vào vùng', () => {
    const v = vungAnToan('9:16', 1080, 1920);
    expect(v).toMatchObject({ x0: 0.04, y0: 0.12, x1: 0.85, y1: 0.8, doc: true });
    const k = dayVaoVung({ x0: 0.3, y0: 0.88, x1: 0.7, y1: 0.96 }, v);
    expect(k.thu).toBe(1);
    expect(k.dx).toBe(0);
    expect(0.96 + k.dy).toBeCloseTo(0.8, 5);
    expect(vungAnToan('16:9', 1920, 1080).doc).toBe(false);
  });
  it('bắt đủ lỗi cố ý kèm mốc, "sửa hết" rồi soát lại thì sạch phần sửa được', () => {
    const d = duAnThu();
    const l = d.lop[0];
    const dl: DuLieuSoat = {
      duAn: d, tong: 20, tu: tuThu(), cau: [{ batDau: 0.5, ketThuc: 2.5, chu: 'Xin chào các bạn.' }, { batDau: 6, ketThuc: 9, chu: 'Hôm nay học Dokcer.' }],
      hop: [
        { id: l.id, ten: l.ten, a: 1, b: 4, x0: 0.3, y0: 0.9, x1: 0.7, y1: 0.96, x: 0.5, y: 0.93, co: 60 },
        { id: 'phu-de', ten: 'Phụ đề', a: 0.5, b: 9, x0: 0.1, y0: 0.88, x1: 0.9, y1: 0.94 },
      ],
    };
    const loi = soat(doThu(), dl, { rong: 1080, cao: 1920 });
    const loai = loi.map((x) => x.loai);
    for (const k of ['do-lon', 'dinh-vo', 'im-lang', 'nhac-che', 'vung-an-toan', 'chinh-ta', 'khung-den'] as const) expect(loai).toContain(k);
    expect(loi.find((x) => x.ma === 'dinh-tp')!.t).toBeCloseTo(2.9, 1);
    expect(loi.find((x) => x.loai === 'im-lang' && x.muc === 'loi')).toMatchObject({ t: 2.5, den: 6 });
    expect(loi.find((x) => x.ma === 'den-0')).toMatchObject({ t: 15, den: 16 });
    expect(loi.find((x) => x.loai === 'nhac-che')!.muc).toBe('loi');

    const { lenh, phuDe } = lenhSuaSoat(loi, d);
    expect(phuDe).toEqual([{ t: 7.5, chu: 'Hôm nay học Docker.' }]);
    expect(lenh[lenh.length - 1].loai).toBe('catKhoangLang');
    let x = d;
    for (const k of lenh) { const r = apDung(x, k, 20); expect(r.loi).toBeUndefined(); x = r.duAn; }
    expect(x.amThanh).toMatchObject({ chuanHoa: true, giamNhacKhiNoi: true });
    expect(x.amPhu[0].amLuong).toBeLessThan(0.3);
    expect(x.phuDe.vungAnToan).toBe(true);
    const l2 = x.lop.find((y) => y.id === l.id)!;
    expect(l2.loai === 'chu' && l2.noiDung).toBe('Cài toàn bộ Docker');
    expect(l2.ten).toBe('Cài toàn bộ Docker');
    // Lớp chạy cùng lúc phụ đề đốt ⇒ dời lên mép trên vùng an toàn (không chồng dải phụ đề ở dưới).
    expect(l2.y).toBeCloseTo(0.16, 2);
    // Cắt: 2,5–6 (−3 s), 12–20 (−7,5 s) và đoạn đen 15–16 nằm trong đó.
    expect(tongDaiChuoi(x.chuoi)).toBeCloseTo(20 - 3 - 7.5, 1);

    // Soát lại trên dự án đã sửa (bản xuất "sạch"): không còn lỗi sửa được.
    const tu2 = tuThu().map((w) => (w.a >= 6 ? { ...w, a: w.a - 3, b: w.b - 3 } : w));
    const sach: DoBanXuat = { ...doThu(), I: -14.2, tp: -1.6, sp: -2, khung: doThu().khung.map((k) => ({ ...k, tp: -3, sp: -3, m: tu2.some((w) => w.b > k.t - 0.25 && w.a < k.t - 0.15) ? -14 : -30 })), den: [] };
    const loi2 = soat(sach, { ...dl, duAn: x, tong: tongDaiChuoi(x.chuoi), tu: tu2, cau: [], hop: [{ ...dl.hop[0], y0: 0.13, y1: 0.19, y: l2.y }, { ...dl.hop[1], x0: 0.15, x1: 0.85, y0: 0.7, y1: 0.78 }] }, { rong: 1080, cao: 1920 });
    expect(loi2.filter((y) => y.muc === 'loi')).toEqual([]);
  });
  it('hạ nhạc / bật ducking ⇒ bật luôn chuẩn hoá (khỏi tụt độ lớn ở vòng sau)', () => {
    const d: DuAn = { ...duAnMoi(30), amThanh: { ...duAnMoi(30).amThanh, chuanHoa: false, giamNhacKhiNoi: false } };
    const { lenh } = lenhSuaSoat([{ ma: 'nhac-che', loai: 'nhac-che', muc: 'loi', t: 0, moTa: '', cachSua: '', sua: [{ kieu: 'ducking' }] }], d);
    expect(lenh).toEqual([{ loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true }]);
  });
  it('chữ chồng phụ đề đốt (đều trong vùng an toàn) ⇒ lỗi + dời lên trên', () => {
    const d = duAnThu();
    const l = d.lop[0];
    const loi = soat(null, { duAn: { ...d, lop: d.lop.map((x) => (x.loai === 'chu' ? { ...x, noiDung: 'Cài Docker' } : x)) }, tong: 20, tu: null, cau: [], hop: [
      { id: l.id, ten: l.ten, a: 1, b: 4, x0: 0.3, y0: 0.72, x1: 0.7, y1: 0.78, x: 0.5, y: 0.75, co: 60 },
      { id: 'phu-de', ten: 'Phụ đề', a: 0.5, b: 9, x0: 0.15, y0: 0.7, x1: 0.85, y1: 0.78 },
    ] }, { rong: 1080, cao: 1920 });
    const c = loi.find((x) => x.ma === `chong-${l.id}`)!;
    expect(c).toMatchObject({ muc: 'loi', t: 1, den: 4 });
    expect(c.sua[0]).toMatchObject({ kieu: 'doi-lop', y: 0.16 });
  });
});
