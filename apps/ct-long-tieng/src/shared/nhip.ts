/**
 * Bắt nhịp nhạc thuần JS (không cần Python/librosa): đường bao khởi âm (spectral flux) → tempo (tự tương quan có
 * thiên về 120 BPM hoặc BPM gợi ý của kho) → bám nhịp bằng quy hoạch động (Ellis 2007) → phách mạnh = pha 4/4 có
 * tổng năng lượng khởi âm tần thấp lớn nhất. Hàm thuần, có test bằng tiếng click tổng hợp.
 *
 * Vào: PCM mono Float32 (main giải mã bằng ffmpeg, 22050 Hz). Ra: giây của beat / downbeat trong tệp.
 */

export const NHIP_TAN_SO = 22050;
const HOP = 512;
const CUA = 1024;

export interface KetQuaNhip {
  bpm: number;
  beat: number[];
  downbeat: number[];
}

/** FFT radix-2 tại chỗ (re, im dài 2^k). */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const g = (-2 * Math.PI) / len;
    const wr = Math.cos(g);
    const wi = Math.sin(g);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const a = i + k;
        const b = a + len / 2;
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

/** Đường bao khởi âm (mỗi khung HOP mẫu): toàn dải + riêng dải trầm (< ~200 Hz, cho phách mạnh). */
export function duongBaoKhoiAm(pcm: Float32Array): { toan: Float64Array; tram: Float64Array } {
  const soKhung = Math.max(0, Math.floor((pcm.length - CUA) / HOP) + 1);
  const toan = new Float64Array(soKhung);
  const tram = new Float64Array(soKhung);
  const han = new Float64Array(CUA).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / CUA));
  const nua = CUA / 2;
  const binTram = Math.max(2, Math.round((200 * CUA) / NHIP_TAN_SO));
  let truoc = new Float64Array(nua);
  const re = new Float64Array(CUA);
  const im = new Float64Array(CUA);
  for (let f = 0; f < soKhung; f += 1) {
    const o = f * HOP;
    for (let i = 0; i < CUA; i += 1) { re[i] = pcm[o + i] * han[i]; im[i] = 0; }
    fft(re, im);
    const nay = new Float64Array(nua);
    let s = 0;
    let st = 0;
    for (let k = 1; k < nua; k += 1) {
      nay[k] = Math.log1p(100 * Math.hypot(re[k], im[k]));
      const d = nay[k] - truoc[k];
      if (d > 0) { s += d; if (k <= binTram) st += d; }
    }
    toan[f] = f ? s : 0;
    tram[f] = f ? st : 0;
    truoc = nay;
  }
  // Bỏ nền chậm (trung bình trượt ~0,5 s) rồi nắn về [0, 1].
  const chuan = (x: Float64Array) => {
    const w = Math.round((0.5 * NHIP_TAN_SO) / HOP);
    const ra = new Float64Array(x.length);
    let tong = 0;
    for (let i = 0; i < x.length; i += 1) {
      tong += x[i];
      if (i - w >= 0) tong -= x[i - w];
      ra[i] = Math.max(0, x[i] - tong / Math.min(i + 1, w));
    }
    let max = 0;
    for (const v of ra) if (v > max) max = v;
    if (max > 0) for (let i = 0; i < ra.length; i += 1) ra[i] /= max;
    return ra;
  };
  return { toan: chuan(toan), tram: chuan(tram) };
}

/** Tempo (BPM) bằng tự tương quan đường bao, thiên về `goiY` (mặc định 120) theo phân bố log-chuẩn. */
export function uocTempo(bao: Float64Array, goiY = 120): number {
  const fps = NHIP_TAN_SO / HOP;
  const lagMin = Math.floor((60 * fps) / 210);
  const lagMax = Math.ceil((60 * fps) / 55);
  let tot = -1;
  let lagTot = Math.round((60 * fps) / goiY);
  const diem: number[] = [];
  for (let lag = lagMin; lag <= lagMax && lag < bao.length; lag += 1) {
    let s = 0;
    for (let i = lag; i < bao.length; i += 1) s += bao[i] * bao[i - lag];
    s /= bao.length - lag;
    const bpm = (60 * fps) / lag;
    const w = Math.exp(-0.5 * Math.pow(Math.log2(bpm / goiY) / 0.9, 2));
    diem[lag] = s * w;
    if (s * w > tot) { tot = s * w; lagTot = lag; }
  }
  // Nội suy parabol quanh đỉnh cho BPM lẻ.
  const a = diem[lagTot - 1] ?? 0;
  const b = diem[lagTot] ?? 0;
  const c = diem[lagTot + 1] ?? 0;
  const mau = a - 2 * b + c;
  const lech = mau !== 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / mau)) : 0;
  return (60 * fps) / (lagTot + lech);
}

/** Bám nhịp quy hoạch động: điểm = khởi âm + phạt lệch khỏi chu kỳ nhịp. Trả chỉ số khung của beat. */
export function bamNhip(bao: Float64Array, bpm: number, doCung = 100): number[] {
  const fps = NHIP_TAN_SO / HOP;
  const P = (60 * fps) / bpm;
  const n = bao.length;
  if (!n) return [];
  const diem = new Float64Array(n);
  const truoc = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t += 1) {
    let tot = 0;
    let arg = -1;
    for (let p = Math.max(0, Math.round(t - 2 * P)); p <= t - Math.round(P / 2); p += 1) {
      const s = diem[p] - doCung * Math.pow(Math.log((t - p) / P), 2);
      if (arg < 0 || s > tot) { tot = s; arg = p; }
    }
    diem[t] = bao[t] + (arg >= 0 ? Math.max(0, tot) : 0);
    truoc[t] = arg >= 0 && tot > 0 ? arg : -1;
  }
  // Điểm cuối: khung có điểm cao nhất trong chu kỳ cuối.
  let cuoi = n - 1;
  for (let t = Math.max(0, n - Math.round(P)); t < n; t += 1) if (diem[t] > diem[cuoi]) cuoi = t;
  const ra: number[] = [];
  for (let t = cuoi; t >= 0; t = truoc[t]) { ra.push(t); if (truoc[t] < 0) break; }
  return ra.reverse();
}

/** Toàn bộ: PCM ⇒ bpm + beat + downbeat (giây trong tệp). `goiYBpm` = BPM kho đã đo (librosa) nếu có. */
export function phatHienNhip(pcm: Float32Array, goiYBpm?: number | null): KetQuaNhip {
  const { toan, tram } = duongBaoKhoiAm(pcm);
  if (toan.length < 8) return { bpm: 0, beat: [], downbeat: [] };
  const bpm = goiYBpm && goiYBpm > 40 && goiYBpm < 240 ? goiYBpm : uocTempo(toan);
  const khung = bamNhip(toan, bpm);
  const giay = (f: number) => Math.round(((f * HOP + CUA / 2) / NHIP_TAN_SO) * 1000) / 1000;
  // Phách mạnh: pha 0..3 có tổng khởi âm tần thấp (trống bass) + toàn dải lớn nhất.
  let pha = 0;
  let tot = -1;
  for (let k = 0; k < 4; k += 1) {
    let s = 0;
    for (let i = k; i < khung.length; i += 4) s += 2 * tram[khung[i]] + toan[khung[i]];
    if (s > tot) { tot = s; pha = k; }
  }
  const beat = khung.map(giay);
  return { bpm: Math.round(bpm * 10) / 10, beat, downbeat: beat.filter((_, i) => i % 4 === pha) };
}

/** Mốc beat của một âm thanh phụ trên timeline dựng: dời theo vị trí, lặp theo độ dài tệp, xén theo khúc dùng. */
export function nhipTrenTimeline(beat: number[], m: { batDau: number; ketThuc: number; a: number; thoiLuongTep: number; lapLai: boolean }): number[] {
  const ra: number[] = [];
  const chuKy = m.thoiLuongTep > 0.5 ? m.thoiLuongTep : Infinity;
  for (let vong = 0; vong < 1000; vong += 1) {
    const goc = m.batDau - m.a + vong * chuKy;
    if (goc > m.ketThuc) break;
    for (const b of beat) {
      const t = goc + b;
      if (t >= m.batDau - 1e-6 && t < m.ketThuc) ra.push(Math.round(t * 1000) / 1000);
    }
    if (!m.lapLai || !Number.isFinite(chuKy)) break;
  }
  return ra;
}
