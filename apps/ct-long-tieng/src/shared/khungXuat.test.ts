import { describe, expect, it } from 'vitest';
import { cuaSoKhungXuat, giayXemKhungXuat, khungXuatTai, mocTuaXuat, oKhungDau } from './khungXuat';

/** Khung CUỐI qua cửa sổ đọc `-ss ss` + `locCuaSo` (giữ giờ < dai − 20 µs) — cái khung màu thật / khung nháp nhận được. */
const khungDoc = (pts: number[], w: { ss: number; dai: number }) => {
  const ds = pts.filter((p) => p >= w.ss - 1e-9 && p - w.ss < w.dai - 2e-5);
  return ds.length ? ds[ds.length - 1] : null;
};
/** Cửa sổ chặn bằng `-t dai` (cách MAU vòng 3): ffmpeg đo `-t` từ khung ĐẦU TIÊN đọc được ⇒ [q, q + dai). */
const khungDocT = (pts: number[], w: { ss: number; dai: number }) => {
  const q = pts.find((p) => p >= w.ss - 1e-9);
  if (q === undefined) return null;
  const ds = pts.filter((p) => p >= q && p < q + w.dai - 1e-9);
  return ds[ds.length - 1] ?? null;
};
/** Cách cũ: `-ss tn` = khung đầu tiên có pts ≥ tn. */
const khungSsCu = (pts: number[], tn: number) => pts.find((p) => p >= tn - 1e-9) ?? null;
/** `<video>` khi dừng: khung có pts ≤ currentTime lớn nhất. */
const khungVideo = (pts: number[], ct: number) => { let r: number | null = null; for (const p of pts) if (p <= ct + 1e-9) r = p; return r; };
/** Ô lưới khung đầu như main đo (`showinfo` sau `-ss mocTuaXuat(a)`). */
const n0Cua = (pts: number[], a: number) => oKhungDau((pts.find((p) => p >= mocTuaXuat(a) - 1e-9) ?? 0) - mocTuaXuat(a));
const cuaSo = (pts: number[], a: number, tn: number) => cuaSoKhungXuat(a, tn, { n0: n0Cua(pts, a), moc: mocTuaXuat(a) });

// iPhone VFR (đo từ selfie.mov): khung 0 ở 0, rồi 0,011667 + (k−1)/30.
const iphone = [0, ...Array.from({ length: 200 }, (_, k) => 0.011667 + k / 30)];
const cfr = (fps: number, lech = 0, giay = 12) => Array.from({ length: Math.round(giay * fps) }, (_, k) => lech + k / fps);
// Nguồn thử LECHKHUNG (sọc nhị phân mã hoá số khung) — cùng công thức pts lúc tạo.
const v0117 = Array.from({ length: 360 }, (_, k) => (k === 0 ? 0 : k / 30 + 0.0117));
const pocket = Array.from({ length: 358 }, (_, k) => 0.033 + (k * 1001) / 30000);
const rung = Array.from({ length: 360 }, (_, k) => k).filter((k) => k % 17 !== 5).map((k) => k / 30 + 0.0117 + 0.006 * Math.sin((k / 30) * 51));

describe('MAU / LECHKHUNG — khung màu thật lấy đúng khung bản xuất', () => {
  it('mô hình khớp bản xuất THẬT (dungLenhXuat + ffmpeg 8.1, đọc sọc số khung): 10 ô đầu', () => {
    const o = (pts: number[], a: number) => Array.from({ length: 10 }, (_, m) => pts.indexOf(khungXuatTai(pts, a, a + m / 30)!));
    expect(o(cfr(30, 0, 12), 3.27)).toEqual([99, 100, 101, 102, 103, 104, 105, 106, 107, 108]); // n0 = 1
    expect(o(cfr(25, 0, 12), 2.02)).toEqual([51, 52, 53, 54, 55, 55, 56, 57, 58, 59]);
    expect(o(cfr(60, 0, 12), 0)).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18]); // ô nửa khung làm tròn lên
    expect(o(v0117, 2.02)).toEqual([61, 62, 63, 64, 65, 66, 67, 68, 69, 70]);
    expect(o(pocket, 3.27)).toEqual([98, 99, 100, 101, 102, 103, 104, 105, 106, 107]);
  });

  it('iPhone VFR: mốc lưới và giữa hai mốc đều ra khung của bản xuất; cách -ss cũ lệch +1 khung giữa hai mốc', () => {
    expect(khungXuatTai(iphone, 0, 1.5)).toBeCloseTo(1.511667, 5); // ô 45 = khung nguồn 46
    let lechCu = 0;
    for (let tn = 0.5; tn < 5; tn += 0.007) {
      const xuat = khungXuatTai(iphone, 0, tn);
      expect(khungDoc(iphone, cuaSo(iphone, 0, tn))).toBeCloseTo(xuat!, 6);
      if (Math.abs((khungSsCu(iphone, tn) ?? -1) - xuat!) > 1e-6) lechCu += 1;
    }
    expect(lechCu).toBeGreaterThan(100); // cách cũ lệch ở phần lớn các mốc giữa lưới
  });

  it('nguồn 60 / 25 / 30 fps lệch lưới, 29,97 Pocket, VFR rung + rơi khung, clip bắt đầu giữa tệp: khung đọc = khung bản xuất', () => {
    for (const pts of [cfr(60), cfr(25), cfr(30, 0.021), cfr(29.97), v0117, pocket, rung]) {
      for (const a of [0, 2.02, 3.02, 3.27, 2.0004, 4.515]) {
        for (let tn = a; tn < a + 3; tn += 0.0123) {
          expect(khungDoc(pts, cuaSo(pts, a, tn))).toBe(khungXuatTai(pts, a, tn));
        }
      }
    }
  });

  it('bỏ ô khung đầu (n0) hoặc chặn mép bằng -t ⇒ lệch một khung (lỗi trước LECHKHUNG)', () => {
    const p30 = cfr(30, 0, 12);
    let khongN0 = 0;
    let chanT = 0;
    const p25 = cfr(25, 0, 12);
    for (let m = 0; m < 30; m += 1) {
      const tn = 3.27 + (m + 0.35) / 30;
      if (khungDoc(p30, cuaSoKhungXuat(3.27, tn)) !== khungXuatTai(p30, 3.27, tn)) khongN0 += 1;
      const tn25 = (m + 0.35) / 30;
      if (khungDocT(p25, cuaSo(p25, 0, tn25)) !== khungXuatTai(p25, 0, tn25)) chanT += 1;
    }
    expect(khongN0).toBe(30); // khung đầu 3,3 s rơi 0,9 khung sau mốc 3,27 ⇒ cả clip lệch
    expect(chanT).toBeGreaterThan(5);
  });

  it('cửa sổ không đọc lùi quá mốc tua (bản xuất bỏ khung trước a); mốc tua làm tròn mili giây như s3', () => {
    const w = cuaSoKhungXuat(3, 3);
    expect(w.ss).toBe(3);
    expect(w.dai).toBeCloseTo(0.5 / 30, 9);
    expect(mocTuaXuat(2.0004)).toBe(2);
    expect(mocTuaXuat(4.5155)).toBe(4.516);
    expect(oKhungDau(0.0329333)).toBe(1);
    expect(oKhungDau(0.0133)).toBe(0);
    expect(oKhungDau(1 / 60)).toBe(1);
  });
});

describe('LECHKHUNG — <video> khung xem khi dừng hiện đúng khung bản xuất', () => {
  it('tua tới giayXemKhungXuat ⇒ khung pts ≤ currentTime = khung bản xuất (mọi loại nguồn, mọi chỗ trong ô)', () => {
    for (const pts of [cfr(30, 0, 12), cfr(25, 0, 12), cfr(60, 0, 12), iphone, v0117, pocket, rung]) {
      for (const a of [0, 2.02, 3.27, 2.0004]) {
        for (let tn = a; tn < a + 3; tn += 0.0091) {
          expect(khungVideo(pts, giayXemKhungXuat(a, tn, n0Cua(pts, a)))).toBe(khungXuatTai(pts, a, tn));
        }
      }
    }
  });

  it('tua thẳng tới tn (cách cũ) lệch bản xuất ở phần lớn mốc của nguồn lệch lưới', () => {
    let lech = 0;
    const p30 = cfr(30, 0, 12);
    for (let m = 0; m < 30; m += 1) { const tn = 2.02 + (m + 0.3) / 30; if (khungVideo(p30, tn) !== khungXuatTai(p30, 2.02, tn)) lech += 1; }
    expect(lech).toBe(30); // khung ở k/30, clip từ 2,02 ⇒ video hiện khung TRƯỚC khung bản xuất ở đầu mỗi ô
  });
  it('giây dựng đọc ngược từ currentTime (làm tròn micro giây) vẫn ra đúng ô — ⌥→ không đứng im một lần bấm', () => {
    const a = 2.02;
    for (let k = 0; k < 90; k += 1) {
      const T = k / 30;
      const tnVideo = Math.round((a + T) * 1e6) / 1e6; // Chromium giữ currentTime tới µs
      const Tdoc = tnVideo - a;
      expect(giayXemKhungXuat(a, a + Tdoc, 0)).toBeCloseTo(giayXemKhungXuat(a, a + T, 0), 9);
      expect(cuaSoKhungXuat(a, a + Tdoc).dai).toBeCloseTo(cuaSoKhungXuat(a, a + T).dai, 9);
    }
    expect(Math.round((giayXemKhungXuat(a, 2.553333, 0) - mocTuaXuat(a)) * 30 - 0.5)).toBe(16); // mốc đo được 16/12
  });
});
