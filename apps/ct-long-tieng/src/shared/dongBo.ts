/**
 * ĐỒNG BỘ THEO SÓNG ÂM (I4) — khớp giờ hai nguồn quay cùng một cảnh (điện thoại + mic rời, hoặc hai góc máy) bằng
 * tiếng của chúng. Hàm THUẦN (không DOM, không Node), có test `dongBo.test.ts`; main giải mã PCM bằng ffmpeg rồi gọi
 * `khopSong` (xem `main/dongBoNguon.ts`).
 *
 * Quy ước kết quả: giây của nguồn B ứng với giây t của nguồn A là   t_B = lech + toc · t
 * (toc = 1 + độ trôi nhịp; hai máy lệch đồng hồ 0,01–0,05 % ⇒ toc 1,0001–1,0005).
 *
 * Ba bước:
 *  1. THÔ — đường bao khởi âm (log năng lượng 20 ms, bước 10 ms, chỉ giữ phần TĂNG): bền với khác mic / EQ / AGC / ồn
 *     vì chỉ còn "lúc nào có âm bật lên". Tương quan chéo bằng FFT trên cả hai tệp, lệch tới ±10 phút ⇒ đỉnh ±10 ms.
 *  2. MỊN — GCC-PHAT (tương quan chéo đã làm trắng phổ, dải 150–3800 Hz) trên ~30 cửa sổ 4 s rải đều phần chồng nhau,
 *     tìm quanh lệch thô ⇒ độ lệch từng cửa sổ chính xác cỡ 1/8 ms (nội suy parabol).
 *  3. Khớp đường thẳng bền (Theil–Sen rồi bình phương tối thiểu trên điểm khớp) qua (t, lệch) ⇒ lech + toc; cửa sổ nào
 *     lệch quá 4 ms so với đường thẳng là "không khớp" (tiếng vọng, đoạn chỉ một máy nghe thấy).
 * Độ tin cậy 0..1 = độ nổi của đỉnh thô (z-score + tỉ số đỉnh nhì) × tỉ lệ cửa sổ mịn khớp đường thẳng.
 */
import type { Clip } from './duAn';
import { batDauClip } from './chuoi';

/** Tần số lấy mẫu PCM main đưa vào (mono). 8 kHz: đủ cho tiếng nói, 10 phút = 4,8 triệu mẫu. */
export const TAN_SO_DONG_BO = 8000;
/** Lệch lớn nhất được tìm (giây). */
export const LECH_TOI_DA = 600;
/** Trôi nhịp lớn nhất chấp nhận (0,2 % — đồng hồ máy quay thật lệch < 0,05 %); quá ⇒ coi là khớp sai, bỏ trôi. */
const TROI_TOI_DA = 0.002;

export interface KetQuaKhop {
  /** t_B = lech + toc · t_A (giây). */
  lech: number;
  toc: number;
  /** 0..1. */
  tinCay: number;
  muc: 'cao' | 'vua' | 'thap';
  /** Trôi nhịp (phần triệu): (toc − 1) · 1e6. */
  troiPpm: number;
  /** Có bù trôi nhịp không (đủ dài + đủ điểm khớp + trôi đáng kể). */
  coTroi: boolean;
  /** Số cửa sổ mịn dùng được / số khớp đường thẳng. */
  soCua: number;
  soKhop: number;
  /** Sai lệch lớn nhất của các cửa sổ khớp so với đường thẳng (ms) — ước lượng độ chính xác. */
  saiSoMs: number;
  /** Lệch theo bước thô (giây) — để so. */
  lechTho: number;
  /** Phần chồng nhau của hai nguồn theo giây của A. */
  chong: [number, number];
  ghiChu: string[];
}

// ── FFT ──────────────────────────────────────────────────────────────────────────

const luyThua2 = (n: number) => { let p = 1; while (p < n) p <<= 1; return p; };

/** FFT radix-2 tại chỗ (re, im dài 2^k); `nguoc` = biến đổi ngược (chưa chia N). */
export function fft(re: Float64Array, im: Float64Array, nguoc = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  const dau = nguoc ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const g = (dau * 2 * Math.PI) / len;
    const wr = Math.cos(g);
    const wi = Math.sin(g);
    const nua = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < nua; k += 1) {
        const a = i + k;
        const b = a + nua;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

// ── Bước 1: đường bao khởi âm + tương quan thô ────────────────────────────────────

/** Đường bao khởi âm, mỗi khung `hop` mẫu (mặc định 10 ms): phần tăng của log năng lượng (đã nhấn cao tần), chuẩn hoá. */
export function duongBaoKhoiAm(x: Float32Array, sr: number, hop = Math.round(sr / 100)): Float64Array {
  const cua = hop * 2;
  const n = x.length >= cua ? Math.floor((x.length - cua) / hop) + 1 : 0;
  const e = new Float64Array(n);
  let tong = 0;
  for (let k = 0; k < n; k += 1) {
    let s = 0;
    const d = k * hop;
    for (let i = d; i < d + cua; i += 1) { const y = x[i] - 0.97 * (i > 0 ? x[i - 1] : 0); s += y * y; }
    e[k] = s;
    tong += s;
  }
  const san = (n ? tong / n : 0) * 1e-3 + 1e-12;
  const o = new Float64Array(n);
  let truoc = n ? Math.log(e[0] + san) : 0;
  for (let k = 1; k < n; k += 1) { const l = Math.log(e[k] + san); o[k] = Math.max(0, l - truoc); truoc = l; }
  let tb = 0;
  for (let k = 0; k < n; k += 1) tb += o[k];
  tb = n ? tb / n : 0;
  let ss = 0;
  for (let k = 0; k < n; k += 1) { o[k] -= tb; ss += o[k] * o[k]; }
  const lc = Math.sqrt(ss / Math.max(1, n)) || 1;
  for (let k = 0; k < n; k += 1) o[k] /= lc;
  return o;
}

/** Đỉnh parabol quanh chỉ số i của mảng giá trị (y0, y1, y2) ⇒ phần lẻ −0,5..0,5. */
const parabol = (y0: number, y1: number, y2: number): number => {
  const m = y0 - 2 * y1 + y2;
  return Math.abs(m) < 1e-12 ? 0 : Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / m));
};

/**
 * Tương quan chéo r[L] = Σ x[k]·y[k+L] (L dương ⇒ sự kiện ở y đến SAU x), L ∈ [−maxLag, maxLag], chỉ xét L có phần chồng
 * ≥ `chongMin` mẫu. Trả lệch đỉnh (mẫu, có phần lẻ), z-score của đỉnh và tỉ số đỉnh nhì (ngoài ±`cachNhi` mẫu) / đỉnh.
 */
export function tuongQuanTho(x: Float64Array, y: Float64Array, maxLag: number, chongMin: number, cachNhi: number): { lag: number; z: number; tiSoNhi: number; dinh: number } | null {
  const N = luyThua2(x.length + y.length);
  const xr = new Float64Array(N); xr.set(x);
  const xi = new Float64Array(N);
  const yr = new Float64Array(N); yr.set(y);
  const yi = new Float64Array(N);
  fft(xr, xi); fft(yr, yi);
  // conj(X)·Y
  for (let k = 0; k < N; k += 1) {
    const a = xr[k]; const b = -xi[k]; const c = yr[k]; const d = yi[k];
    xr[k] = a * c - b * d; xi[k] = a * d + b * c;
  }
  fft(xr, xi, true);
  const lo = Math.max(-maxLag, -(x.length - chongMin));
  const hi = Math.min(maxLag, y.length - chongMin);
  if (hi < lo) return null;
  const gt = (L: number) => xr[(L + N) % N] / N;
  let best = lo; let vBest = -Infinity; let s = 0; let ss = 0; let dem = 0;
  for (let L = lo; L <= hi; L += 1) {
    const v = gt(L);
    s += v; ss += v * v; dem += 1;
    if (v > vBest) { vBest = v; best = L; }
  }
  let nhi = -Infinity;
  for (let L = lo; L <= hi; L += 1) if (Math.abs(L - best) > cachNhi) { const v = gt(L); if (v > nhi) nhi = v; }
  const tb = s / dem;
  const lc = Math.sqrt(Math.max(1e-24, ss / dem - tb * tb));
  const le = best > lo && best < hi ? parabol(gt(best - 1), vBest, gt(best + 1)) : 0;
  return { lag: best + le, z: (vBest - tb) / lc, tiSoNhi: vBest > 0 && Number.isFinite(nhi) ? Math.max(0, nhi) / vBest : 1, dinh: vBest };
}

// ── Bước 2: GCC-PHAT từng cửa sổ ───────────────────────────────────────────────────

/**
 * GCC-PHAT: cửa sổ a[a0, a0+W) so với b quanh b0 (lệch −S..S mẫu). Trả lệch (mẫu, có phần lẻ — b0 + lag là chỗ của a0 trong
 * b) và chất lượng đỉnh (đỉnh / RMS của tương quan trong khoảng tìm). Cửa sổ vượt mép tệp ⇒ null.
 */
export function gccPhat(a: Float32Array, a0: number, b: Float32Array, b0: number, W: number, S: number, sr: number): { lag: number; q: number } | null {
  if (a0 < 0 || a0 + W > a.length || b0 - S < 0 || b0 + W + S > b.length) return null;
  const N = luyThua2(W + 2 * S + W);
  const xr = new Float64Array(N); const xi = new Float64Array(N);
  const yr = new Float64Array(N); const yi = new Float64Array(N);
  for (let i = 0; i < W; i += 1) xr[i] = a[a0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (W - 1)));
  for (let i = 0; i < W + 2 * S; i += 1) yr[i] = b[b0 - S + i];
  fft(xr, xi); fft(yr, yi);
  const kLo = Math.ceil((150 * N) / sr);
  const kHi = Math.floor((Math.min(3800, sr / 2 - 100) * N) / sr);
  for (let k = 0; k < N; k += 1) {
    const f = k <= N / 2 ? k : N - k;
    if (f < kLo || f > kHi) { xr[k] = 0; xi[k] = 0; continue; }
    const p = xr[k]; const q = -xi[k]; const c = yr[k]; const d = yi[k];
    const re = p * c - q * d; const im = p * d + q * c;
    const m = Math.hypot(re, im) + 1e-12;
    xr[k] = re / m; xi[k] = im / m;
  }
  fft(xr, xi, true);
  // r[m] = Σ x[i]·y[i+m], m ∈ [0, 2S] ⇒ lệch m − S.
  let best = 0; let vBest = -Infinity; let ss = 0;
  for (let m = 0; m <= 2 * S; m += 1) { const v = xr[m]; ss += v * v; if (v > vBest) { vBest = v; best = m; } }
  const rms = Math.sqrt(ss / (2 * S + 1)) || 1e-12;
  const le = best > 0 && best < 2 * S ? parabol(xr[best - 1], vBest, xr[best + 1]) : 0;
  return { lag: best + le - S, q: vBest / rms };
}

// ── Bước 3: khớp đường thẳng bền ──────────────────────────────────────────────────

const trungVi = (ds: number[]): number => {
  if (!ds.length) return 0;
  const s = [...ds].sort((x, y) => x - y);
  const g = s.length >> 1;
  return s.length % 2 ? s[g] : (s[g - 1] + s[g]) / 2;
};

/** Khớp L = c + d·t bền với điểm lạc (Theil–Sen ⇒ lọc |sai| < nguong ⇒ bình phương tối thiểu). `doc` = có ước lượng độ dốc không. */
export function khopDuong(ds: Array<{ t: number; L: number }>, nguong = 0.004, doc = true): { c: number; d: number; khop: number[] } {
  if (!ds.length) return { c: 0, d: 0, khop: [] };
  const span = Math.max(...ds.map((p) => p.t)) - Math.min(...ds.map((p) => p.t));
  let d = 0;
  if (doc && ds.length >= 4 && span > 0) {
    const doc2: number[] = [];
    for (let i = 0; i < ds.length; i += 1) for (let j = i + 1; j < ds.length; j += 1) {
      const dt = ds[j].t - ds[i].t;
      if (Math.abs(dt) > span / 4) doc2.push((ds[j].L - ds[i].L) / dt);
    }
    d = trungVi(doc2);
  }
  let c = trungVi(ds.map((p) => p.L - d * p.t));
  let khop: number[] = [];
  for (const ng of [nguong * 2, nguong, nguong]) {
    khop = ds.flatMap((p, i) => (Math.abs(p.L - (c + d * p.t)) < ng ? [i] : []));
    if (!khop.length) break;
    if (doc && khop.length >= 4) {
      let st = 0; let sl = 0; let stt = 0; let stl = 0;
      for (const i of khop) { st += ds[i].t; sl += ds[i].L; stt += ds[i].t * ds[i].t; stl += ds[i].t * ds[i].L; }
      const n = khop.length;
      const mau = n * stt - st * st;
      if (Math.abs(mau) > 1e-9) { d = (n * stl - st * sl) / mau; c = (sl - d * st) / n; } else c = sl / n;
    } else c = trungVi(khop.map((i) => ds[i].L - d * ds[i].t));
  }
  return { c, d, khop };
}

// ── Tổng hợp ───────────────────────────────────────────────────────────────────────

const kep01 = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Khớp hai sóng âm mono cùng tần số `sr`. `a` = nguồn tham chiếu (thường là video có hình), `b` = nguồn cần đặt theo a.
 * Trả t_B = lech + toc · t_A kèm độ tin cậy.
 */
export function khopSong(a: Float32Array, b: Float32Array, sr: number, tuyChon: { lechToiDa?: number; soCua?: number } = {}): KetQuaKhop {
  const ghiChu: string[] = [];
  const hop = Math.round(sr / 100);
  const ea = duongBaoKhoiAm(a, sr, hop);
  const eb = duongBaoKhoiAm(b, sr, hop);
  const fps = sr / hop;
  const lechToiDa = Math.min(tuyChon.lechToiDa ?? LECH_TOI_DA, LECH_TOI_DA);
  const ngan = Math.min(ea.length, eb.length);
  const chongMin = Math.max(Math.round(Math.min(5 * fps, ngan * 0.5)), 1);
  const tho = ea.length > 10 && eb.length > 10 ? tuongQuanTho(ea, eb, Math.round(lechToiDa * fps), chongMin, Math.round(0.5 * fps)) : null;
  const rong: KetQuaKhop = {
    lech: 0, toc: 1, tinCay: 0, muc: 'thap', troiPpm: 0, coTroi: false, soCua: 0, soKhop: 0, saiSoMs: 0, lechTho: 0, chong: [0, 0], ghiChu,
  };
  if (!tho) { ghiChu.push('Hai nguồn quá ngắn hoặc không chồng lên nhau đủ 5 giây.'); return rong; }
  const lechTho = tho.lag / fps;
  const dA = a.length / sr;
  const dB = b.length / sr;
  const chong: [number, number] = [Math.max(0, -lechTho), Math.min(dA, dB - lechTho)];
  const daiChong = chong[1] - chong[0];

  // ── Mịn ──
  const W = Math.round(sr * Math.max(1, Math.min(4, daiChong / 3)));
  const S = Math.round(sr * Math.max(0.15, Math.min(1, 0.05 + 3e-4 * daiChong)));
  const soCuaMuon = tuyChon.soCua ?? 30;
  let rmsA = 0;
  for (let i = 0; i < a.length; i += 7) rmsA += a[i] * a[i];
  rmsA = Math.sqrt(rmsA / Math.max(1, Math.ceil(a.length / 7)));
  const diem: Array<{ t: number; L: number; q: number }> = [];
  const dauCua = chong[0] + S / sr + 0.05;
  const cuoiCua = chong[1] - W / sr - S / sr - 0.05;
  if (cuoiCua > dauCua - 1e-9) {
    const n = Math.max(1, Math.min(soCuaMuon, Math.floor((cuoiCua - dauCua) / (W / sr / 2)) + 1));
    for (let k = 0; k < n; k += 1) {
      const t0 = n === 1 ? (dauCua + cuoiCua) / 2 : dauCua + ((cuoiCua - dauCua) * k) / (n - 1);
      const a0 = Math.round(t0 * sr);
      let e = 0;
      for (let i = a0; i < a0 + W; i += 3) e += a[i] * a[i];
      if (Math.sqrt(e / (W / 3)) < rmsA * 0.15) continue; // đoạn lặng — PHAT chỉ còn khớp ồn
      const b0 = Math.round((t0 + lechTho) * sr);
      const g = gccPhat(a, a0, b, b0, W, S, sr);
      if (!g || g.q < 4) continue;
      diem.push({ t: t0 + W / sr / 2, L: (b0 - a0 + g.lag) / sr, q: g.q });
    }
  }
  const span = diem.length ? diem[diem.length - 1].t - diem[0].t : 0;
  const choDoc = diem.length >= 6 && span >= 45;
  const kd = khopDuong(diem, 0.004, choDoc);
  let { c, d } = kd;
  const khop = kd.khop;
  if (Math.abs(d) > TROI_TOI_DA) { ghiChu.push(`Trôi nhịp đo được ${(d * 100).toFixed(3)} % — quá lớn, bỏ qua (có thể khớp sai).`); const k2 = khopDuong(diem, 0.004, false); c = k2.c; d = 0; }
  const tGiua = (chong[0] + chong[1]) / 2;
  const coTroi = choDoc && khop.length >= 6 && Math.abs(d) * span > 0.002;
  if (!coTroi && d !== 0) { c += d * tGiua; d = 0; }
  let saiSo = 0;
  for (const i of khop) saiSo = Math.max(saiSo, Math.abs(diem[i].L - (c + d * diem[i].t)));
  let lech = c;
  if (!khop.length) { lech = lechTho; ghiChu.push('Bước mịn không có cửa sổ nào khớp — dùng lệch thô (±10 ms).'); }
  // Lệch thô là "trung bình" cả đoạn chồng; có trôi nhịp thì nó nằm đâu đó giữa lệch đầu và lệch cuối của đường thẳng mịn.
  const l0 = c + d * chong[0];
  const l1 = c + d * chong[1];
  const xaTho = Math.max(0, Math.min(l0, l1) - lechTho, lechTho - Math.max(l0, l1));
  if (khop.length && xaTho > 0.08) ghiChu.push(`Lệch mịn khác lệch thô ${(xaTho * 1000).toFixed(0)} ms.`);

  // ── Độ tin cậy ──
  const sTho = Math.min(kep01((tho.z - 5) / 10), kep01((1 - tho.tiSoNhi) / 0.25));
  const tiLeKhop = diem.length ? khop.length / diem.length : 0;
  const sMin = khop.length >= 3 ? tiLeKhop : khop.length ? tiLeKhop * 0.5 : 0;
  const hopThoMin = khop.length && xaTho < 0.08;
  let tinCay = khop.length ? (0.35 * sTho + 0.65 * sMin) * (hopThoMin ? 1 : 0.5) : 0.6 * sTho;
  if (sTho < 0.15 && tiLeKhop < 0.5) tinCay = Math.min(tinCay, 0.2);
  tinCay = Math.round(kep01(tinCay) * 100) / 100;
  if (coTroi) ghiChu.push(`Hai máy trôi nhịp ${(d * 1e6).toFixed(0)} ppm (${(d * 100).toFixed(3)} %) — đã bù tốc độ (cuối đoạn chồng lệch ${(Math.abs(d) * span * 1000).toFixed(0)} ms nếu không bù).`);
  return {
    lech, toc: 1 + d, tinCay, muc: tinCay >= 0.65 ? 'cao' : tinCay >= 0.35 ? 'vua' : 'thap', troiPpm: Math.round(d * 1e6),
    coTroi, soCua: diem.length, soKhop: khop.length, saiSoMs: Math.round(saiSo * 10000) / 10, lechTho, chong, ghiChu,
  };
}

// ── Áp vào dự án ───────────────────────────────────────────────────────────────────

/** Giây ở nguồn B ứng với giây t của nguồn A. */
export const giayB = (m: { lech: number; toc: number }, t: number): number => m.lech + m.toc * t;

/** Mô tả độ lệch cho người đọc: "B chậm hơn A 1,234 s" / "B sớm hơn A …". */
export function moTaLech(lech: number): string {
  const ms = Math.round(Math.abs(lech) * 1000);
  const s = ms >= 1000 ? `${(ms / 1000).toFixed(3).replace('.', ',')} s` : `${ms} ms`;
  if (ms === 0) return 'trùng giờ';
  return lech > 0 ? `bắt đầu ghi sớm hơn ${s}` : `bắt đầu ghi muộn hơn ${s}`;
}

/**
 * GÓC MÁY THỨ HAI: với mỗi clip của nguồn `nguonA` trên rãnh chính (tốc độ 1), tạo khúc video phủ của nguồn B đúng giờ
 * (t_B = lech + toc·t_A). Trôi nhịp đáng kể ⇒ chia khúc ≤ 30 s, mỗi khúc neo lại giờ (sai ≤ nửa khúc × trôi).
 * Trả danh sách {a, b, batDau} (giây B, giây dựng) + các clip bỏ qua (đổi tốc độ / B chưa ghi).
 */
export function doanGocMay(chuoi: Clip[], nguonA: string, m: { lech: number; toc: number }, thoiLuongB = Infinity): { doan: Array<{ a: number; b: number; batDau: number }>; boQua: string[] } {
  const bd = batDauClip(chuoi);
  const doan: Array<{ a: number; b: number; batDau: number }> = [];
  const boQua: string[] = [];
  const buoc = Math.abs(m.toc - 1) > 5e-5 ? 30 : Infinity;
  chuoi.forEach((c, i) => {
    if (c.nguon !== nguonA) return;
    if ((c.toc ?? 1) !== 1 || c.duongCong) { boQua.push(`${c.id}: clip đổi tốc độ`); return; }
    let a = c.a;
    let co = false;
    while (a < c.b - 0.05) {
      const b = Math.min(c.b, a + buoc);
      // Kẹp theo phần B có ghi: B bắt đầu sau A ⇒ bỏ phần đầu; B hết trước ⇒ bỏ phần cuối.
      let aa = a; let bb = b;
      if (giayB(m, aa) < 0) aa = -m.lech / m.toc;
      if (giayB(m, bb) > thoiLuongB) bb = (thoiLuongB - m.lech) / m.toc;
      if (bb - aa >= 0.1) {
        // Neo ở GIỮA khúc: sai lệch hai đầu ≤ nửa khúc × trôi (30 s × 0,05 % ⇒ ≤ 7,5 ms).
        const dauB = giayB(m, (aa + bb) / 2) - (bb - aa) / 2;
        doan.push({ a: Math.max(0, dauB), b: Math.max(0, dauB) + (bb - aa), batDau: bd[i] + (aa - c.a) });
        co = true;
      }
      a = b;
    }
    if (!co) boQua.push(`${c.id}: góc máy kia không ghi đoạn này`);
  });
  return { doan, boQua };
}
