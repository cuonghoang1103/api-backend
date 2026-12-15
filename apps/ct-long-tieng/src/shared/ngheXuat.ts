/**
 * "Nghe như bản xuất": phần THUẦN của bản mô phỏng gần đúng ba xử lý tiếng mà chỉ bản xuất mới có (`lenhXuat.ts › xuLyAm`):
 *   • nhạc lùi khi có lời  — `sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400` (cùng đường cong tĩnh + cùng hằng số bao);
 *   • khử ồn               — `afftdn=nr=12:nf=-40` ⇒ gần đúng bằng bộ giãn xuống (expander): dưới ngưỡng thì hạ tối đa 12 dB;
 *   • chuẩn hoá −14 LUFS   — `loudnorm=I=-14` ⇒ đo độ to tích hợp (BS.1770, có cổng) của bản trộn rồi bù một hệ số.
 * Đồ thị WebAudio nằm ở `renderer/dung/ngheNhuXuat.ts`; ở đây chỉ có toán, có test.
 */

export const dB = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -Infinity);
export const tuDb = (d: number): number => Math.pow(10, d / 20);

/** Ducking của bản xuất (sidechaincompress). */
export const DUCK = { nguongDb: dB(0.02), tiLe: 8, goiDb: dB(2.82843), tanCong: 0.02, nha: 0.4 } as const;

/**
 * Nhạc bị hạ bao nhiêu dB (số ≤ 0) khi bao của tiếng nói ở mức `mucDb` (dBFS, RMS). Đường cong của sidechaincompress:
 * trên ngưỡng thì phần vượt chia cho tỉ lệ; quanh ngưỡng ±gối/2 nối mềm bậc hai.
 */
export function giamNhac(mucDb: number): number {
  if (!Number.isFinite(mucDb)) return 0;
  const { nguongDb: T, tiLe: R, goiDb: W } = DUCK;
  const x = mucDb - T;
  if (x <= -W / 2) return 0;
  const doc = 1 / R - 1;
  if (x >= W / 2) return doc * x;
  return (doc * (x + W / 2) ** 2) / (2 * W);
}

/**
 * Một bước của bộ dò bao (trên BÌNH PHƯƠNG mẫu, như ffmpeg với detection=rms). ffmpeg đổi attack/release thành hệ số
 * `1/(ms·sr/4000)` mỗi mẫu ⇒ hằng số thời gian = attack/4 và release/4.
 */
export function buocBao(bao: number, binhPhuong: number, dt: number, tanCong: number = DUCK.tanCong, nha: number = DUCK.nha): number {
  const tau = (binhPhuong > bao ? tanCong : nha) / 4;
  return bao + (binhPhuong - bao) * (1 - Math.exp(-dt / Math.max(1e-4, tau)));
}

/**
 * Bộ dò bao chạy TỪNG MẪU trên `mau[tu..]` — đúng cách ffmpeg làm (hệ số mỗi mẫu = 1/(ms·sr/4000)). Tấn công nhanh gấp 20 lần
 * nhả nên bao nằm gần ĐỈNH của bình phương chứ không phải trung bình: đo thật, dò theo khối 10 ms cho nhạc lùi hụt ~3 dB so
 * với bản xuất.
 */
export function baoTheoMau(bao: number, mau: Float32Array, tu = 0, sr = 48000, tanCong: number = DUCK.tanCong, nha: number = DUCK.nha): number {
  const kT = Math.min(1, 4 / (tanCong * sr));
  const kN = Math.min(1, 4 / (nha * sr));
  let e = bao;
  for (let i = Math.max(0, tu); i < mau.length; i += 1) { const x = mau[i] * mau[i]; e += (x - e) * (x > e ? kT : kN); }
  return e;
}

/** Khử ồn gần đúng: tiếng nói dưới `nguongDb` thì hạ 1 dB cho mỗi dB hụt, tối đa `toiDa` dB (afftdn nr=12). */
export const KHU_ON = { nguongDb: -40, toiDa: 12, tanCong: 0.02, nha: 0.6, thongCao: 80 } as const;
export function khuOn(mucDb: number): number {
  if (!Number.isFinite(mucDb)) return -KHU_ON.toiDa;
  return -Math.max(0, Math.min(KHU_ON.toiDa, KHU_ON.nguongDb - mucDb));
}

/** Độ to (LUFS) của một khối có tổng năng lượng các kênh (đã lọc K) là `e`. */
export const lufsCua = (e: number): number => (e > 0 ? -0.691 + 10 * Math.log10(e) : -Infinity);

/**
 * Độ to tích hợp BS.1770 từ năng lượng các khối 400 ms: bỏ khối dưới −70 LUFS, rồi bỏ khối thấp hơn trung bình 10 LU.
 * Không còn khối nào ⇒ null.
 */
export function doToTichHop(khoi: number[]): number | null {
  const tb = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const a = khoi.filter((e) => lufsCua(e) > -70);
  if (!a.length) return null;
  const nguong = lufsCua(tb(a)) - 10;
  const b = a.filter((e) => lufsCua(e) > nguong);
  return b.length ? lufsCua(tb(b)) : null;
}

/**
 * Sổ năng lượng theo thời gian DỰNG: mỗi ô `buoc` giây giữ năng lượng mới nhất nghe được ở đó (nghe lại thì ghi đè, không cộng
 * dồn). Khối 400 ms = trung bình các ô liền nhau đã biết đủ.
 */
export class SoDoTo {
  private o = new Map<number, number>();
  constructor(readonly buoc = 0.1) {}
  ghi(t: number, nangLuong: number): void { if (t >= 0 && Number.isFinite(nangLuong)) this.o.set(Math.floor(t / this.buoc + 1e-6), nangLuong); }
  xoa(): void { this.o.clear(); }
  /** Số giây đã nghe. */
  get daNghe(): number { return this.o.size * this.buoc; }
  khoi(): number[] {
    const n = Math.max(1, Math.round(0.4 / this.buoc));
    const ra: number[] = [];
    for (const k of this.o.keys()) {
      let s = 0;
      let du = true;
      for (let i = 0; i < n; i += 1) { const e = this.o.get(k + i); if (e === undefined) { du = false; break; } s += e; }
      if (du) ra.push(s / n);
    }
    return ra;
  }
  tichHop(): number | null { return doToTichHop(this.khoi()); }
}

export const LUFS_XUAT = -14;
/** Hệ số bù (dB) đưa bản trộn có độ to `lufs` về −14 LUFS; chưa đo được ⇒ dùng `duPhong` (lần nghe trước) hoặc 0. Giới hạn ±24 dB. */
export function buChuanHoa(lufs: number | null, duPhong: number | null = null, mucTieu = LUFS_XUAT): number {
  const l = lufs ?? duPhong;
  if (l === null || !Number.isFinite(l)) return 0;
  return Math.max(-24, Math.min(24, mucTieu - l));
}

/**
 * DynamicsCompressorNode của WebAudio TỰ cộng bù (makeup) = (1 / mức ra ở 0 dBFS)^0,6. Trả số dB nó tự cộng, để trừ lại
 * (bản xuất dùng alimiter level=false — không bù). Gối = 0.
 */
export function buTuDongMayNen(nguongDb: number, tiLe: number): number {
  const raO0 = nguongDb + (0 - nguongDb) / tiLe;
  return -raO0 * 0.6;
}

/** Bộ chặn đỉnh cuối chuỗi của bản xuất: trần −2 dBFS. */
export const CHAN = { nguongDb: -2, tiLe: 20, tanCong: 0.003, nha: 0.05 } as const;

/** Khoá nhận biết "bản trộn đã đổi" (đổi thì độ to đã đo không còn đúng). */
export function khoaTron(d: { amThanh: unknown; chuoi: Array<{ nguon: string; a: number; b: number; amLuong: number; tat: boolean; amNguon?: string; toc?: number }>; amPhu: Array<{ id: string; tep: string; batDau: number; ketThuc: number; a: number; amLuong: number; kieu: string }> }): string {
  return JSON.stringify([d.amThanh, d.chuoi.map((c) => [c.nguon, c.a, c.b, c.amLuong, c.tat, c.amNguon ?? '', c.toc ?? 1]), d.amPhu.map((m) => [m.tep, m.batDau, m.ketThuc, m.a, m.amLuong, m.kieu])]);
}
