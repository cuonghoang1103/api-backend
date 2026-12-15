/**
 * J5 — Mixer: xử lý tín hiệu THUẦN của một dải kênh (không DOM, không Node) — chạy trong AudioWorklet của khung xem trước
 * (`renderer/dung/mixerWorklet.ts`), trong OfflineAudioContext (đo đối chiếu) và trong vitest.
 *
 * Mỗi khối là bản chép lại ĐÚNG THUẬT TOÁN của bộ lọc ffmpeg mà bản xuất dùng (`shared/mixer.ts › chuoiKenhFfmpeg`), để
 * "nghe xem trước = bản xuất":
 *   • EQ          — biquad RBJ: `lowshelf` / `equalizer` / `highshelf` (t=q).
 *   • Máy nén     — `acompressor` (dò RMS trung bình các kênh, gối mềm Hermite, hệ số tấn công/nhả 1/(ms·sr/4000)).
 *   • Cổng ồn     — `agate` (cùng bộ dò; dưới ngưỡng thì giãn xuống, sàn = range).
 *   • De-esser    — `deesser` (thuật toán airwindows DeEss, từng kênh riêng).
 *   • Chặn đỉnh   — `alimiter` là bộ chặn nhìn trước có ASC, KHÔNG chép y nguyên: ở đây là bộ chặn nhìn trước đơn giản cùng
 *                   trần / tấn công / nhả. Dưới trần thì hai bên giống hệt; lúc đang chặn thì khác nhau (đo ở mixerFf.test.ts).
 * Số đo so với ffmpeg 6.0 ghi ở `main/mixerFf.test.ts`.
 */
import { heSoPan, type BangEq, type DaiKenh } from './mixer';

export const SR_MIXER = 48000;
const tuDb = (d: number): number => Math.pow(10, d / 20);

/** Hệ số biquad (đã chia a0). */
export interface HeSoBq { b0: number; b1: number; b2: number; a1: number; a2: number }

/** Hệ số RBJ của một băng EQ — đúng công thức `af_biquads.c` với width_type = q. */
export function heSoBang(b: BangEq, sr = SR_MIXER): HeSoBq {
  const A = Math.pow(10, b.g / 40);
  const w0 = (2 * Math.PI * Math.min(b.f, sr * 0.49)) / sr;
  const cs = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * Math.max(0.05, b.q));
  let b0: number; let b1: number; let b2: number; let a0: number; let a1: number; let a2: number;
  if (b.kieu === 'dinh') {
    b0 = 1 + alpha * A; b1 = -2 * cs; b2 = 1 - alpha * A;
    a0 = 1 + alpha / A; a1 = -2 * cs; a2 = 1 - alpha / A;
  } else {
    const beta = 2 * Math.sqrt(A) * alpha;
    if (b.kieu === 'thap') {
      b0 = A * ((A + 1) - (A - 1) * cs + beta); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - beta);
      a0 = (A + 1) + (A - 1) * cs + beta; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - beta;
    } else {
      b0 = A * ((A + 1) + (A - 1) * cs + beta); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - beta);
      a0 = (A + 1) - (A - 1) * cs + beta; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - beta;
    }
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

/** Độ lợi (dB) của một biquad tại tần số f — để vẽ đường EQ và kiểm đáp tuyến. */
export function dapTuyenDb(h: HeSoBq, f: number, sr = SR_MIXER): number {
  const w = (2 * Math.PI * f) / sr;
  const c1 = Math.cos(w); const s1 = Math.sin(w); const c2 = Math.cos(2 * w); const s2 = Math.sin(2 * w);
  const tu = (h.b0 + h.b1 * c1 + h.b2 * c2) ** 2 + (h.b1 * s1 + h.b2 * s2) ** 2;
  const mau = (1 + h.a1 * c1 + h.a2 * c2) ** 2 + (h.a1 * s1 + h.a2 * s2) ** 2;
  return 10 * Math.log10(tu / mau);
}

/** Tổng độ lợi (dB) của cả EQ (các băng đang bật có g ≠ 0) tại f. */
export function dapTuyenEq(bang: BangEq[], f: number, sr = SR_MIXER): number {
  return bang.filter((b) => Math.abs(b.g) >= 0.05).reduce((s, b) => s + dapTuyenDb(heSoBang(b, sr), f, sr), 0);
}

class Bq {
  private x1 = [0, 0]; private x2 = [0, 0]; private y1 = [0, 0]; private y2 = [0, 0];
  constructor(private h: HeSoBq) {}
  chay(ch: number, a: Float32Array | Float64Array): void {
    const { b0, b1, b2, a1, a2 } = this.h;
    let x1 = this.x1[ch]; let x2 = this.x2[ch]; let y1 = this.y1[ch]; let y2 = this.y2[ch];
    for (let i = 0; i < a.length; i += 1) {
      const x = a[i];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      a[i] = y;
    }
    this.x1[ch] = x1; this.x2[ch] = x2; this.y1[ch] = y1; this.y2[ch] = y2;
  }
}

function hermite(x: number, x0: number, x1: number, p0: number, p1: number, m0: number, m1: number): number {
  const rong = x1 - x0;
  const t = (x - x0) / rong;
  const M0 = m0 * rong; const M1 = m1 * rong;
  const t2 = t * t; const t3 = t2 * t;
  const c2 = -3 * p0 - 2 * M0 + 3 * p1 - M1;
  const c3 = 2 * p0 + M0 - 2 * p1 + M1;
  return c3 * t3 + c2 * t2 + M0 * t + p0;
}

const GOI = 2.82843;

/** `acompressor` (detection=rms, link=average, knee=2.82843, mix=1). */
class MayNen {
  private bao = 0;
  private kT: number; private kN: number; private bu: number;
  private thres: number; private tiLe: number; private goiDau: number; private goiCuoi: number; private nenCuoi: number; private adjDau: number;
  constructor(p: DaiKenh['nen'], sr: number) {
    const nguong = tuDb(p.nguong);
    this.kT = Math.min(1, 1 / ((p.tanCong * sr) / 4000));
    this.kN = Math.min(1, 1 / ((p.nha * sr) / 4000));
    this.bu = tuDb(p.bu);
    this.tiLe = p.tiLe;
    this.thres = Math.log(nguong);
    const linDau = nguong / Math.sqrt(GOI);
    this.adjDau = linDau * linDau;
    this.goiDau = Math.log(linDau);
    this.goiCuoi = Math.log(nguong * Math.sqrt(GOI));
    this.nenCuoi = (this.goiCuoi - this.thres) / p.tiLe + this.thres;
  }
  chay(L: Float32Array, R: Float32Array): void {
    let e = this.bao;
    for (let i = 0; i < L.length; i += 1) {
      let x = (Math.abs(L[i]) + Math.abs(R[i])) / 2;
      x *= x;
      e += (x - e) * (x > e ? this.kT : this.kN);
      let g = 1;
      if (e > 0 && e > this.adjDau) {
        const doc = Math.log(e) * 0.5;
        let ra = (doc - this.thres) / this.tiLe + this.thres;
        if (doc < this.goiCuoi) ra = hermite(doc, this.goiDau, this.goiCuoi, this.goiDau, this.nenCuoi, 1, 1 / this.tiLe);
        g = Math.exp(ra - doc);
      }
      const k = g * this.bu;
      L[i] *= k; R[i] *= k;
    }
    this.bao = e;
  }
}

/** `agate` (detection=rms, link=average, knee=2.82843, ratio=2). */
class CongOn {
  private bao = 0;
  private kT: number; private kN: number; private san: number;
  private thres: number; private goiDau: number; private goiCuoi: number; private linCuoi: number;
  private readonly tiLe = 2;
  constructor(p: DaiKenh['cong'], sr: number) {
    let nguong = tuDb(p.nguong);
    nguong *= nguong; // detection = rms ⇒ so trên bình phương
    this.kT = Math.min(1, 1 / ((p.tanCong * sr) / 4000));
    this.kN = Math.min(1, 1 / ((p.nha * sr) / 4000));
    this.san = tuDb(p.giam);
    this.thres = Math.log(nguong);
    this.linCuoi = nguong * Math.sqrt(GOI);
    this.goiDau = Math.log(nguong / Math.sqrt(GOI));
    this.goiCuoi = Math.log(this.linCuoi);
  }
  chay(L: Float32Array, R: Float32Array): void {
    let e = this.bao;
    for (let i = 0; i < L.length; i += 1) {
      let x = (Math.abs(L[i]) + Math.abs(R[i])) / 2;
      x *= x;
      e += (x - e) * (x > e ? this.kT : this.kN);
      let g = 1;
      if (e > 0 && e < this.linCuoi) {
        const doc = Math.log(e);
        let ra = (doc - this.thres) * this.tiLe + this.thres;
        if (doc > this.goiDau) ra = hermite(doc, this.goiDau, this.goiCuoi, (this.goiDau - this.thres) * this.tiLe + this.thres, this.goiCuoi, this.tiLe, 1);
        g = Math.max(this.san, Math.exp(ra - doc));
      }
      L[i] *= g; R[i] *= g;
    }
    this.bao = e;
  }
}

/** `deesser` (airwindows DeEss) — trạng thái riêng từng kênh. */
class DeEss {
  private s1 = [0, 0]; private s2 = [0, 0]; private s3 = [0, 0]; private m1 = [0, 0]; private m2 = [0, 0];
  private rA = [1, 1]; private rB = [1, 1]; private iA = [0, 0]; private iB = [0, 0]; private lat = [false, false];
  private cuong: number; private toiDa: number; private iir: number;
  constructor(p: DaiKenh['deEss'], sr: number) {
    const tiLe = sr < 44100 ? 44100 / sr : sr / 44100;
    this.cuong = Math.pow(p.manh, 5) * (8192 / tiLe);
    this.toiDa = 1 / Math.pow(10, ((DE_ESS_M - 1) * 48) / 20);
    this.iir = Math.pow(DE_ESS_F, 2) / tiLe;
  }
  chay(ch: number, a: Float32Array): void {
    let s1 = this.s1[ch]; let s2 = this.s2[ch]; let s3 = this.s3[ch]; let m1 = this.m1[ch]; let m2 = this.m2[ch];
    let rA = this.rA[ch]; let rB = this.rB[ch]; let iA = this.iA[ch]; let iB = this.iB[ch]; let lat = this.lat[ch];
    const { cuong, toiDa, iir } = this;
    for (let i = 0; i < a.length; i += 1) {
      let x: number = a[i];
      s3 = s2; s2 = s1; s1 = x;
      m1 = (s1 - s2) * ((s1 - s2) / 1.3);
      m2 = (s2 - s3) * ((s1 - s2) / 1.3);
      let nhay = (m1 - m2) * ((m1 - m2) / 1.3);
      const tocT = 7 + nhay * 1024;
      nhay = 1 + cuong * cuong * nhay;
      nhay = Math.min(nhay, cuong);
      const hoi = 1 + 0.01 / nhay;
      const lech = 1 - Math.abs(x);
      if (lat) {
        iA = iA * (1 - lech * iir) + x * (lech * iir);
        if (rA < nhay) rA = (rA * tocT + nhay) / (tocT + 1); else rA = 1 + (rA - 1) / hoi;
        rA = Math.min(rA, toiDa);
        x = iA + (x - iA) / rA;
      } else {
        iB = iB * (1 - lech * iir) + x * (lech * iir);
        if (rB < nhay) rB = (rB * tocT + nhay) / (tocT + 1); else rB = 1 + (rB - 1) / hoi;
        rB = Math.min(rB, toiDa);
        x = iB + (x - iB) / rB;
      }
      lat = !lat;
      a[i] = x;
    }
    this.s1[ch] = s1; this.s2[ch] = s2; this.s3[ch] = s3; this.m1[ch] = m1; this.m2[ch] = m2;
    this.rA[ch] = rA; this.rB[ch] = rB; this.iA[ch] = iA; this.iB[ch] = iB; this.lat[ch] = lat;
  }
}
/** Hai tham số cố định của `deesser` trong bản xuất (m = mức khử tối đa, f = phần tần số giữ lại). */
export const DE_ESS_M = 0.5;
export const DE_ESS_F = 0.5;

/** Tấn công / nhả của bộ chặn đỉnh (ms) — cùng số với `alimiter` của bản xuất. */
export const CHAN_TAN_CONG = 5;
export const CHAN_NHA = 50;

/**
 * Bộ chặn đỉnh nhìn trước: trễ `CHAN_TAN_CONG` ms, độ lợi = min(1, trần / đỉnh sắp tới), hạ tuyến tính trong lúc nhìn trước,
 * nhả tuyến tính. Đầu ra TRỄ `doTre` mẫu (ffmpeg `latency=true` thì bù trễ — khi so mẫu phải dịch lại).
 */
export class ChanDinh {
  private tre: number; private dL: Float32Array; private dR: Float32Array; private gD: Float32Array; private vt = 0;
  private g = 1; private buoc = 0; private kN: number; private kT: number; private tran: number;
  constructor(tranDb: number, sr = SR_MIXER) {
    this.tran = tuDb(tranDb);
    this.tre = Math.max(1, Math.round((CHAN_TAN_CONG / 1000) * sr));
    this.dL = new Float32Array(this.tre); this.dR = new Float32Array(this.tre); this.gD = new Float32Array(this.tre).fill(1);
    this.kN = 1 / ((CHAN_NHA / 1000) * sr);
    this.kT = 1 - Math.exp(-4 / this.tre);
  }
  get doTre(): number { return this.tre; }
  chay(L: Float32Array, R: Float32Array): void {
    const n = this.tre;
    for (let i = 0; i < L.length; i += 1) {
      const dinh = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      const can = dinh > this.tran ? this.tran / dinh : 1;
      // Độ lợi cần cho mẫu vừa vào: ép cả cửa sổ nhìn trước không vượt quá nó (nhỏ nhất trượt, cửa sổ ngắn nên duyệt thẳng khi cần).
      if (can < 1) for (let k = 0; k < n; k += 1) if (this.gD[k] > can) this.gD[k] = can;
      const j = this.vt;
      const ra = this.gD[j];
      // Hạ dần trong lúc nhìn trước (đã biết trước `n` mẫu ⇒ tới đỉnh là đã hạ đủ ~98 %), nhả chậm; phần sót thì kẹp cứng ở trần.
      // Nhả TUYẾN TÍNH như alimiter: về 1 trong `CHAN_NHA` ms kể từ mức thấp nhất của lần chặn vừa rồi.
      if (ra < this.g) { this.g += (ra - this.g) * this.kT; this.buoc = (1 - this.g) * this.kN; }
      else this.g = Math.min(ra, this.g + this.buoc);
      const oL = this.dL[j]; const oR = this.dR[j];
      this.dL[j] = L[i]; this.dR[j] = R[i]; this.gD[j] = can;
      const T = this.tran;
      L[i] = Math.max(-T, Math.min(T, oL * this.g)); R[i] = Math.max(-T, Math.min(T, oR * this.g));
      this.vt = (j + 1) % n;
    }
  }
}

/** Lọc K (BS.1770) ở 48 kHz: kệ cao rồi thông cao. */
const K1: HeSoBq = { b0: 1.53512485958697, b1: -2.69169618940638, b2: 1.19839281085285, a1: -1.69065929318241, a2: 0.73248077421585 };
const K2: HeSoBq = { b0: 1, b1: -2, b2: 1, a1: -1.99004745483398, a2: 0.99007225036621 };

/** Số đo một khối 100 ms: đỉnh mẫu (tuyến tính) + năng lượng đã lọc K (tổng hai kênh, trung bình bình phương). */
export interface KhoiDo { dinh: number; nangLuong: number }

/** Đồng hồ: gom đỉnh + năng lượng K theo khối `buoc` giây. */
export class DongHo {
  private k1 = new Bq(K1); private k2 = new Bq(K2);
  private tam = [new Float64Array(0), new Float64Array(0)];
  private dinh = 0; private tong = 0; private dem = 0; private soMau: number;
  constructor(sr = SR_MIXER, buoc = 0.1) { this.soMau = Math.round(sr * buoc); }
  /** Trả các khối vừa đầy (thường 0 hoặc 1). */
  do(L: Float32Array, R: Float32Array): KhoiDo[] {
    const ra: KhoiDo[] = [];
    if (this.tam[0].length !== L.length) this.tam = [new Float64Array(L.length), new Float64Array(L.length)];
    const [a, b] = this.tam;
    a.set(L); b.set(R);
    this.k1.chay(0, a); this.k2.chay(0, a); this.k1.chay(1, b); this.k2.chay(1, b);
    for (let i = 0; i < L.length; i += 1) {
      const p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (p > this.dinh) this.dinh = p;
      this.tong += a[i] * a[i] + b[i] * b[i];
      this.dem += 1;
      if (this.dem >= this.soMau) {
        ra.push({ dinh: this.dinh, nangLuong: this.tong / this.dem });
        this.dinh = 0; this.tong = 0; this.dem = 0;
      }
    }
    return ra;
  }
}

/** Cả dải kênh: EQ → máy nén → cổng ồn → de-esser → chặn đỉnh → cần gạt → pan (`heSoPan`, chung với bản xuất). Xử lý tại chỗ hai kênh L/R cùng độ dài. */
export class BoXuLyKenh {
  private eq: Bq[] = [];
  private nen: MayNen | null = null;
  private cong: CongOn | null = null;
  private de: DeEss | null = null;
  private chan: ChanDinh | null = null;
  private gat = 1;
  private gL = 1; private gR = 1;
  constructor(k: DaiKenh | null, sr = SR_MIXER) {
    if (!k) return;
    if (k.eq.bat) this.eq = k.eq.bang.filter((b) => Math.abs(b.g) >= 0.05).map((b) => new Bq(heSoBang(b, sr)));
    if (k.nen.bat) this.nen = new MayNen(k.nen, sr);
    if (k.cong.bat) this.cong = new CongOn(k.cong, sr);
    if (k.deEss.bat && k.deEss.manh > 0) this.de = new DeEss(k.deEss, sr);
    if (k.chan.bat) this.chan = new ChanDinh(k.chan.tran, sr);
    this.gat = k.tat ? 0 : tuDb(k.amLuong);
    [this.gL, this.gR] = heSoPan(k.pan);
  }
  /** Độ trễ (mẫu) dải thêm vào — chỉ bộ chặn đỉnh nhìn trước. */
  get doTre(): number { return this.chan ? this.chan.doTre : 0; }
  chay(L: Float32Array, R: Float32Array): void {
    for (const b of this.eq) { b.chay(0, L); b.chay(1, R); }
    this.nen?.chay(L, R);
    this.cong?.chay(L, R);
    if (this.de) { this.de.chay(0, L); this.de.chay(1, R); }
    this.chan?.chay(L, R);
    const gL = this.gat * this.gL; const gR = this.gat * this.gR;
    if (gL !== 1 || gR !== 1) for (let i = 0; i < L.length; i += 1) { L[i] *= gL; R[i] *= gR; }
  }
}
