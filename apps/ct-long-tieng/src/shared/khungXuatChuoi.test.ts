/**
 * KHUNG043 — chuỗi clip nối thẳng + clip đổi tốc độ: mô hình "bản xuất hiện khung nguồn nào ở giây dựng T" phải khớp bản
 * xuất THẬT. Fixture `__fixtures__/khung-xuat-chuoi.json`: số khung nguồn (sọc nhị phân mã hoá số khung) của TỪNG khung của
 * bản xuất dựng bằng chính `dungLenhXuat` + ffmpeg-static 6.0 (như app), 30 khung/s — 8 ca: 30 / 25 / 60 fps, VFR kiểu
 * iPhone, clip 0,77 / 1,01 / 1,05 s (lẻ khung), clip bắt đầu giữa lưới, tốc độ 0,5× / 2× xen tốc độ 1.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Clip } from './duAn';
import { hanNguon, khungXuatO, tocKhongDoi } from './khungChuoi';
import { cuaSoKhungXuat, giayXemKhungXuat, mepKhungXuat, mocTuaXuat, oDauClip, oKhungChuoi, oKhungDau, soKhungClip } from './khungXuat';
import { dungLenhXuat, type ClipXuat } from './lenhXuat';

interface Ca { ten: string; nguon: 'cfr30' | 'cfr25' | 'cfr60' | 'v0117'; clip: number[][]; am: number; xuat: number[] }
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '__fixtures__', 'khung-xuat-chuoi.json'), 'utf8')) as { ca: Ca[] };
const cfr = (fps: number, n: number) => Array.from({ length: n }, (_, k) => k / fps);
// Cùng công thức pts lúc tạo nguồn thử (khung k mang sọc số k).
const PTS: Record<Ca['nguon'], number[]> = { cfr30: cfr(30, 600), cfr25: cfr(25, 500), cfr60: cfr(60, 1200), v0117: Array.from({ length: 600 }, (_, k) => (k === 0 ? 0 : k / 30 + 0.0117)) };

const daiCua = (ca: Ca) => ca.clip.map(([a, b, v]) => (b - a) / (v || 1));
/** Khung nguồn CUỐI có pts trong [g, mép) — cái bản xuất / cửa sổ đọc chọn. */
const cuoiTruoc = (pts: number[], g: number, mep: number) => { let r = -1; for (let j = 0; j < pts.length; j += 1) if (pts[j] >= g - 1e-9 && pts[j] < mep - 2e-5) r = j; return r; };
/** `<video>` khi dừng: khung có pts ≤ currentTime lớn nhất. */
const khungVideo = (pts: number[], ct: number) => { let r = -1; for (let j = 0; j < pts.length; j += 1) if (pts[j] <= ct + 1e-9) r = j; return r; };

/** Tham số lưới của clip i như main đo (`lechKhungDau` sau `-ss mocTuaXuat(a)`). */
function luoi(ca: Ca, i: number, m: number) {
  const pts = PTS[ca.nguon];
  const [a, b, v0] = ca.clip[i];
  const v = v0 || 1;
  const moc = mocTuaXuat(a);
  const d0 = pts.find((p) => p >= moc - 1e-9)! - moc;
  return { a, moc, tuy: { o: m, v, d0, n0: oKhungDau(d0), moc, han: hanNguon({ a, b }, v, moc, d0) } };
}

describe('KHUNG043 — chuỗi clip nối thẳng: bản xuất THẬT cắt mép clip trên lưới khung của cả bài', () => {
  it('tổng số khung = ô lưới của tổng độ dài; tiếng lệch hình < nửa khung (trước: 4 clip 1,01 s ⇒ hình 4,00 s, tiếng 4,04 s)', () => {
    for (const ca of FX.ca) {
      const dai = daiCua(ca);
      expect(ca.xuat.length, ca.ten).toBe(oDauClip(dai.reduce((x, y) => x + y, 0)));
      expect(soKhungClip(dai).reduce((x, y) => x + y, 0), ca.ten).toBe(ca.xuat.length);
      expect(Math.abs(ca.am - ca.xuat.length / 30), ca.ten).toBeLessThan(0.5 / 30 + 1e-3);
    }
    // Cách cũ (mỗi clip tự làm tròn số khung): tổng lệch dần.
    expect([1.01, 1.01, 1.01, 1.01].reduce((s, d) => s + Math.round(d * 30), 0)).toBe(120);
    expect(FX.ca[0].xuat.length).toBe(121);
  });

  it('mọi ô khung của 8 ca (3 chỗ trong mỗi ô): mô hình ô lưới + mép khung = khung bản xuất thật', () => {
    for (const ca of FX.ca) {
      const dai = daiCua(ca);
      for (let k = 0; k < ca.xuat.length; k += 1) for (const f of [0.03, 0.5, 0.97]) {
        const x = oKhungChuoi(dai, (k + f) / 30)!;
        const { a, moc, tuy } = luoi(ca, x.i, x.m);
        const pts = PTS[ca.nguon];
        const nhan = `${ca.ten} ô${k}+${f} (clip ${x.i + 1}, ô ${x.m})`;
        // khung màu thật / khung nháp: cửa sổ đọc ⇒ khung cuối
        const cs = cuaSoKhungXuat(a, 0, tuy);
        expect(cuoiTruoc(pts, cs.ss, cs.ss + cs.dai), nhan).toBe(ca.xuat[k]);
        // khung xem khi dừng: <video> tua tới giayXemKhungXuat
        expect(khungVideo(pts, giayXemKhungXuat(a, 0, tuy.n0, 30, tuy)), nhan).toBe(ca.xuat[k]);
        expect(cuoiTruoc(pts, moc, mepKhungXuat(a, 0, tuy)), nhan).toBe(ca.xuat[k]);
      }
    }
  });

  it('khoá ô khung ở nhiều mốc trong clip 2, 3, 4 (đọc từ bản xuất thật)', () => {
    const tai = (ca: Ca, T: number) => { const x = oKhungChuoi(daiCua(ca), T)!; const { a, tuy } = luoi(ca, x.i, x.m); return { clip: x.i + 1, m: x.m, khung: khungVideo(PTS[ca.nguon], giayXemKhungXuat(a, 0, tuy.n0, 30, tuy)) }; };
    const [A, B, C, D, , E, F, G] = FX.ca;
    // 30 fps, 4 × 1,01 s: mép clip ở ô 30 / 61 / 91 (giây 1,0 / 2,033 / 3,033), không phải giây dựng 1,01 / 2,02 / 3,03.
    expect([1.005, 1.012, 1.5, 2.0, 2.025, 2.034, 2.5, 3.031, 3.034, 3.5, 4.03].map((T) => tai(A, T))).toEqual([
      { clip: 2, m: 0, khung: 150 }, { clip: 2, m: 0, khung: 150 }, { clip: 2, m: 15, khung: 165 }, { clip: 2, m: 30, khung: 180 },
      { clip: 2, m: 30, khung: 180 }, { clip: 3, m: 0, khung: 240 }, { clip: 3, m: 14, khung: 254 }, { clip: 3, m: 29, khung: 269 },
      { clip: 4, m: 0, khung: 330 }, { clip: 4, m: 14, khung: 344 }, { clip: 4, m: 29, khung: 359 },
    ]);
    expect([1.0, 1.4, 2.4, 3.3].map((T) => A.xuat[Math.floor(T * 30 + 1e-6)])).toEqual([150, 162, 251, 338]);
    // clip giữa lưới (3,27 / 6,02 / 9,5) + 0,77 s
    for (const ca of [B, C, D]) for (const T of [0.8, 1.2, 1.55, 1.6, 2.3, 2.4, 3.0, 3.3]) expect(tai(ca, T).khung, `${ca.ten} T=${T}`).toBe(ca.xuat[Math.floor(T * 30 + 1e-6)]);
    // tốc độ: 0,5× (mỗi khung nguồn hai ô), 2× (mỗi ô hai khung nguồn)
    expect([0.1, 0.5, 1.0, 1.98, 2.0, 2.04, 2.5, 2.99].map((T) => tai(E, T))).toEqual([
      { clip: 1, m: 3, khung: 61 }, { clip: 1, m: 15, khung: 67 }, { clip: 1, m: 30, khung: 75 }, { clip: 1, m: 59, khung: 89 },
      { clip: 1, m: 60, khung: 90 }, { clip: 2, m: 0, khung: 151 }, { clip: 2, m: 14, khung: 179 }, { clip: 2, m: 28, khung: 207 },
    ]); // clip 1 (0,5×) dài 2,02 s ⇒ 61 ô; clip 2 (2×) bắt đầu ô 61
    for (const ca of [E, F, G]) for (let T = 0.01; T < ca.xuat.length / 30; T += 0.137) expect(tai(ca, T).khung, `${ca.ten} T=${T}`).toBe(ca.xuat[Math.floor(T * 30 + 1e-6)]);
  });

  it('mô hình cũ (ô = giây dựng − đầu clip timeline; clip theo giây dựng; tốc độ đọc -ss) lệch bản xuất từ clip thứ 2', () => {
    const lechCu = (ca: Ca) => {
      const dai = daiCua(ca);
      let lech = 0;
      for (let k = 0; k < ca.xuat.length; k += 1) for (const f of [0.03, 0.5, 0.97]) {
        const T = (k + f) / 30;
        let i = 0; let S = 0;
        while (i + 1 < dai.length && T >= S + dai[i]) { S += dai[i]; i += 1; }
        const [a, , v0] = ca.clip[i];
        const pts = PTS[ca.nguon];
        const moc = mocTuaXuat(a);
        const d0 = pts.find((p) => p >= moc - 1e-9)! - moc;
        const tn = a + (T - S) * (v0 || 1);
        const cu = v0 && v0 !== 1 ? pts.findIndex((p) => p >= tn - 1e-9) : khungVideo(pts, giayXemKhungXuat(a, tn, oKhungDau(d0)));
        if (cu !== ca.xuat[k]) lech += 1;
      }
      return lech;
    };
    expect(lechCu(FX.ca[0])).toBeGreaterThan(50); // 4 × 1,01 s: mép clip lệch 0,3 / 0,6 / 0,9 khung
    expect(lechCu(FX.ca[5])).toBeGreaterThan(100); // tốc độ 0,5× / 2×
  });

  it('lệnh xuất: luồng hình mỗi clip cắt đúng số khung lưới (lặp khung cuối nếu fps ra thiếu)', () => {
    const clip: ClipXuat[] = [[2, 3.01], [5, 6.01], [8, 9.01], [11, 12.01]].map(([a, b]) => ({ tep: '/x.mp4', a, b, coAm: true, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: 20 }) as ClipXuat);
    const fc = dungLenhXuat({ clip, amPhu: [], rong: 320, cao: 180, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/r.mp4' } as never);
    const ds = [...fc.join(' ').matchAll(/tpad=stop_mode=clone:stop=2,trim=end_frame=(\d+),setpts=PTS-STARTPTS,settb=AVTB\[v(\d)\]/g)].map((m) => Number(m[1]));
    expect(ds).toEqual([30, 31, 30, 30]);
    expect(fc.join(' ')).not.toMatch(/trim=duration=1\.01,setpts=PTS-STARTPTS,settb=AVTB/);
  });
});

describe('KHUNG043 — khungXuatO trên Clip của dự án', () => {
  const clip = (a: number, b: number, them: Partial<Clip> = {}): Clip => ({ id: `c${a}`, nguon: '', a, b, amLuong: 1, tat: false, ...them }) as Clip;
  it('tốc độ không đổi / đường cong / chuyển cảnh vào ⇒ mô hình được (KHUNG047); ngược / đóng băng THÔ ⇒ null (đổi sang tệp J7 trước)', () => {
    expect(tocKhongDoi(clip(0, 2))).toBe(1);
    expect(tocKhongDoi(clip(0, 2, { toc: 0.5 }))).toBe(0.5);
    expect(tocKhongDoi(clip(0, 2, { toc: 2, duongCong: 'hero' }))).toBeNull();
    expect(tocKhongDoi(clip(0, 2, { nguoc: { a: 0, b: 2 } }))).toBeNull();
    expect(tocKhongDoi(clip(0, 0.1, { dongBang: 1 }))).toBeNull();
    const ch = [clip(2, 3.01), clip(5, 6.01, { toc: 2 }), clip(8, 9.01, { chuyen: { kieu: 'xfade:fade', dai: 0.4 } }), clip(11, 12.01)];
    expect(khungXuatO(ch, 1.005)).toEqual({ i: 1, m: 0, v: 2, so: 15 }); // clip 2 dài 0,505 s ⇒ ô 30..44
    expect(khungXuatO(ch, 1.6)).toMatchObject({ i: 2, v: 1 }); // clip 3 có chuyển cảnh vào: luồng gồm tay cầm (khungXuatLuong.test)
    expect(khungXuatO([clip(0, 2, { nguoc: { a: 0, b: 2 } })], 0.5)).toBeNull();
    expect(khungXuatO(ch, 2.6)).toMatchObject({ i: 3, v: 1 }); // clip sau chuyển cảnh vẫn trên lưới
  });
});
