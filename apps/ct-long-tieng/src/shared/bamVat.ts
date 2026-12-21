/**
 * Bám vật cho "Bám theo vật" của mặt nạ — thay VNTrackObjectRequest (Vision) từ 21/12.
 *
 * Vì sao không dùng Vision: đo 21/12 (bước C, `bam.mp4` tổng hợp) Vision bám đúng ~0,4 s rồi ĐỨNG YÊN trong khi vật vẫn
 * chạy (sai 8 → 42 px) mà vẫn báo độ tin ≥ 0,3, nên mặt nạ lệch khỏi vật cho tới khi tự dừng. Vật một màu trên nền có vân là
 * ca điển hình: phần nền nằm trong hộp là thứ duy nhất có vân, và nó nói "đứng yên".
 *
 * Cách làm ở đây:
 * 1. Tách VẬT trong hộp đầu bằng histogram màu (512 ngăn): màu hay gặp trong hộp mà hiếm ở vành nền quanh hộp ⇒ điểm vật.
 *    Vật cùng màu nền (không tách được) ⇒ dùng cả hộp như mẫu thường.
 * 2. Mỗi khung: so mẫu (điểm vật, RGB) quanh vị trí DỰ ĐOÁN (vận tốc khung trước), sai khác mỗi điểm CẮT ở T — điểm bị
 *    che / ra ngoài khung chỉ góp hằng số nên phần còn thấy vẫn định vị được. Lưới thô bước 2 → tinh bước 1 → phần lẻ bằng
 *    parabol theo từng trục.
 * 3. Độ tin = tỉ lệ điểm mẫu khớp (sai < T/3). Dưới NGUONG_DO ⇒ không tin phép đo: đi theo dự đoán (coi như bị che) và báo
 *    độ tin thấp để nơi gọi đếm "mất dấu". Màu mẫu cập nhật chậm trên điểm khớp (vật đổi sáng / xoay nhẹ).
 * 4. Vật bị che MỘT PHÍA ⇒ sai khác phẳng trên cả một khoảng (dời trong khoảng chỉ đổi phần bị che). Điểm thấp nhất là ngẫu
 *    nhiên ⇒ lấy ĐẦU khoảng phía dự đoán (giữ phía suốt đợt che) + ngoại suy đoạn dốc về mức phẳng (mép nhoè trên video nén).
 *    Vận tốc = hồi quy 6 phép đo gần nhất (không EMA — trôi trong đợt mơ hồ). Mẫu lấy giả ngẫu nhiên (lưới đều bước 2 gây
 *    răng cưa chẵn/lẻ); gốc toạ độ nguyên + phần lẻ riêng (làm tròn quanh tâm bán nguyên lệch đều 0,5 px).
 *
 * Đo 21/12: cảnh tổng hợp như `bam.mp4` (test) sai ≤ 2,8 px suốt đường kể cả lúc qua cột; `bam.mp4` THẬT giải mã bằng ffmpeg
 * (đáp án đo từ khung) TB 0,73–0,75 px, max 2,4 px. Vision cùng cảnh: 8 → 42 px.
 *
 * Giới hạn: chỉ bám dời (không xoay / co giãn hộp); vật bị che gần hết hoặc đổi màu đột ngột ⇒ mất dấu; nền cùng màu vật
 * ⇒ kém như bám mẫu thường.
 */

export interface HopPx { x: number; y: number; w: number; h: number }
export interface MauBam { cx: number; cy: number; tin: number; doDuoc: boolean }

/** Ngưỡng cắt sai khác mỗi điểm (tổng |ΔR|+|ΔG|+|ΔB|). */
const T = 90;
/** Tỉ lệ điểm khớp tối thiểu để tin phép đo. */
export const NGUONG_DO = 0.12;
const TOI_DA_DIEM = 1600;

const ngan = (r: number, g: number, b: number): number => ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);

export class BoBamVat {
  private readonly ox: Int16Array;
  private readonly oy: Int16Array;
  private readonly mau: Float32Array;
  private readonly n: number;
  private cx: number;
  private cy: number;
  private vx = 0;
  private vy = 0;
  private f = 0;
  /** Lịch sử phép đo RÕ (không mơ hồ) từng trục: [số khung, toạ độ] — vận tốc = độ dốc hồi quy (trục mơ hồ đi theo dự đoán
   *  nên vận tốc phải chắc: làm mượt mũ đo 21/12 lệch dồn 8–12 px qua 20 khung bị che). */
  private readonly lsX: Array<[number, number]> = [];
  private readonly lsY: Array<[number, number]> = [];
  /** Đầu khoảng phẳng đã chọn ở khung trước (đang trong một đợt bị che) — đầu đi theo vật giữ nguyên phía cả đợt. */
  private ben: { x: 'lo' | 'hi' | null; y: 'lo' | 'hi' | null } = { x: null, y: null };
  /** Độ dốc sai khác (tăng sau 3 px) đo ở khung RÕ gần nhất — làm ngưỡng "phẳng" khi đang bị che (đo tại giữa khoảng phẳng thì
   *  dốc ≈ 0 ⇒ ngưỡng quá chặt, nhiễu vân nền cắt khoảng phẳng làm đôi — đo 21/12). */
  private doc: { x: number; y: number } = { x: 0, y: 0 };
  private tinRo = 1;
  private readonly R0: number;
  /** Phần lẻ của tâm hộp so với gốc nguyên của mẫu (cx/cy bên trong là GỐC NGUYÊN + dịch; tâm thật = gốc + dcx). Làm tròn
   *  offset quanh tâm bán nguyên từng lệch đều +0,5 px (đo 21/12). */
  private readonly dcx: number;
  private readonly dcy: number;
  /** true = mẫu là điểm VẬT tách được khỏi nền; false = cả hộp. */
  readonly tachDuoc: boolean;

  constructor(k: Uint8Array, private readonly w: number, private readonly h: number, hop: HopPx) {
    const x0 = Math.max(0, Math.round(hop.x)); const y0 = Math.max(0, Math.round(hop.y));
    const x1 = Math.min(w, Math.round(hop.x + hop.w)); const y1 = Math.min(h, Math.round(hop.y + hop.h));
    if (x1 - x0 < 4 || y1 - y0 < 4) throw new Error('Hộp bám quá nhỏ hoặc nằm ngoài khung.');
    this.cx = (x0 + x1 - 1) / 2; this.cy = (y0 + y1 - 1) / 2;
    this.R0 = Math.max(8, Math.round(0.5 * Math.max(x1 - x0, y1 - y0)));
    // Histogram trong hộp và ở vành nền (rộng ½ cạnh ngắn của hộp) quanh hộp.
    const m = Math.max(4, Math.round(0.5 * Math.min(x1 - x0, y1 - y0)));
    const hf = new Float32Array(512); const hb = new Float32Array(512);
    let nf = 0; let nb = 0;
    for (let y = Math.max(0, y0 - m); y < Math.min(h, y1 + m); y += 1) {
      for (let x = Math.max(0, x0 - m); x < Math.min(w, x1 + m); x += 1) {
        const i = (y * w + x) * 3; const q = ngan(k[i], k[i + 1], k[i + 2]);
        if (x >= x0 && x < x1 && y >= y0 && y < y1) { hf[q] += 1; nf += 1; } else { hb[q] += 1; nb += 1; }
      }
    }
    // Ngăn "của vật": hay gặp trong hộp, hiếm ở vành nền (làm mượt Laplace để ngăn vành chưa gặp không thành chắc chắn).
    const laNganVat = (q: number): boolean => { const pf = hf[q] / Math.max(1, nf); const pb = (hb[q] + 0.5) / Math.max(1, nb); return pf / (pf + pb) > 0.8; };
    const bw = x1 - x0; const bh = y1 - y0;
    const tho = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y += 1) for (let x = 0; x < bw; x += 1) { const i = ((y + y0) * w + x + x0) * 3; tho[y * bw + x] = laNganVat(ngan(k[i], k[i + 1], k[i + 2])) ? 1 : 0; }
    // Bỏ điểm lẻ loi (vân nền rơi trúng ngăn vật): giữ điểm có ≥ 6/8 láng giềng cũng là vật — đo 21/12: 4–8 % điểm mẫu là nền
    // đứng yên và chúng kéo khung bám chậm lại 1–2 px.
    const vatMap = new Uint8Array(bw * bh);
    let soVat = 0;
    for (let y = 0; y < bh; y += 1) {
      for (let x = 0; x < bw; x += 1) {
        if (!tho[y * bw + x]) continue;
        let lg = 0;
        for (let yy = -1; yy <= 1; yy += 1) for (let xx = -1; xx <= 1; xx += 1) { if (!xx && !yy) continue; const X = x + xx; const Y = y + yy; if (X >= 0 && Y >= 0 && X < bw && Y < bh && tho[Y * bw + X]) lg += 1; }
        if (lg >= 6) { vatMap[y * bw + x] = 1; soVat += 1; }
      }
    }
    const laVat = (x: number, y: number): boolean => vatMap[(y - y0) * bw + (x - x0)] === 1;
    const dt = bw * bh;
    this.tachDuoc = nb > 0 && soVat >= 0.12 * dt && soVat <= 0.95 * dt;
    // Lấy điểm mẫu: TẬP CON giả ngẫu nhiên (hạt cố định) thay vì lưới bước đều — lưới bước 2 gây răng cưa chẵn/lẻ (đo 21/12:
    // sai khác 9,2 ở x lẻ, 12,9 ở x chẵn) làm vỡ phép dò "khoảng mơ hồ" lúc vật bị che.
    const ds: number[] = [];
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        if (this.tachDuoc && !laVat(x, y)) continue;
        ds.push(y * w + x);
      }
    }
    let hat = 0x2545f491;
    const ngau = (): number => { hat ^= hat << 13; hat ^= hat >>> 17; hat ^= hat << 5; return (hat >>> 0) / 4294967296; };
    const lay = Math.min(ds.length, TOI_DA_DIEM);
    for (let i = 0; i < lay; i += 1) { const j = i + Math.floor(ngau() * (ds.length - i)); const tm = ds[i]; ds[i] = ds[j]; ds[j] = tm; }
    const ox: number[] = []; const oy: number[] = []; const mau: number[] = [];
    const gx = Math.floor(this.cx); const gy = Math.floor(this.cy);
    for (let i = 0; i < lay; i += 1) {
      const x = ds[i] % w; const y = Math.floor(ds[i] / w); const q = ds[i] * 3;
      ox.push(x - gx); oy.push(y - gy); mau.push(k[q], k[q + 1], k[q + 2]);
    }
    this.ox = Int16Array.from(ox); this.oy = Int16Array.from(oy); this.mau = Float32Array.from(mau); this.n = ox.length;
    this.dcx = this.cx - gx; this.dcy = this.cy - gy; this.cx = gx; this.cy = gy;
  }

  get viTri(): { cx: number; cy: number } { return { cx: this.cx + this.dcx, cy: this.cy + this.dcy }; }

  /** Sai khác trung bình (cắt ở T) khi tâm mẫu ở (px, py) nguyên; `b` = bước lấy điểm mẫu. */
  private sai(k: Uint8Array, px: number, py: number, b: number): { e: number; khop: number } {
    let s = 0; let khop = 0; let dem = 0;
    for (let j = 0; j < this.n; j += b) {
      const X = px + this.ox[j]; const Y = py + this.oy[j];
      dem += 1;
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) { s += T; continue; }
      const i = (Y * this.w + X) * 3; const c = j * 3;
      let d = Math.abs(k[i] - this.mau[c]) + Math.abs(k[i + 1] - this.mau[c + 1]) + Math.abs(k[i + 2] - this.mau[c + 2]);
      if (d < T / 3) khop += 1;
      if (d > T) d = T;
      s += d;
    }
    return { e: s / Math.max(1, dem), khop: khop / Math.max(1, dem) };
  }

  private static doc(ls: Array<[number, number]>, du: number): number {
    if (ls.length < 2) return du;
    const n = ls.length; let sx = 0; let sy = 0; let sxx = 0; let sxy = 0;
    for (const [a, b] of ls) { sx += a; sy += b; sxx += a * a; sxy += a * b; }
    const m = n * sxx - sx * sx;
    return m > 1e-9 ? (n * sxy - sx * sy) / m : du;
  }

  private ghiTruc(ls: Array<[number, number]>, v: number): void {
    ls.push([this.f, v]);
    if (ls.length > 6) ls.shift();
  }

  buoc(k: Uint8Array): MauBam {
    if (this.f === 0) { this.ghiTruc(this.lsX, this.cx); this.ghiTruc(this.lsY, this.cy); }
    this.f += 1;
    const pxD = this.cx + this.vx; const pyD = this.cy + this.vy;
    const R = Math.min(48, this.R0 + Math.ceil(Math.hypot(this.vx, this.vy)));
    const phat = (x: number, y: number): number => (0.25 * T * ((x - pxD) ** 2 + (y - pyD) ** 2)) / (R * R);
    const cx0 = Math.round(pxD); const cy0 = Math.round(pyD);
    let bx = cx0; let by = cy0; let tot = Infinity;
    const thu = (x: number, y: number, b: number): void => { const v = this.sai(k, x, y, b).e + phat(x, y); if (v < tot) { tot = v; bx = x; by = y; } };
    for (let dy = -R; dy <= R; dy += 2) for (let dx = -R; dx <= R; dx += 2) thu(cx0 + dx, cy0 + dy, 2);
    const gx = bx; const gy = by; tot = Infinity;
    for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) thu(gx + dx, gy + dy, 1);
    const tam = this.sai(k, bx, by, 1);
    const e0 = tam.e + phat(bx, by);
    const le = (em: number, ep: number): number => { const m2 = em + ep - 2 * e0; return m2 > 1e-9 ? Math.max(-0.5, Math.min(0.5, (em - ep) / (2 * m2))) : 0; };
    const fx = le(this.sai(k, bx - 1, by, 1).e + phat(bx - 1, by), this.sai(k, bx + 1, by, 1).e + phat(bx + 1, by));
    const fy = le(this.sai(k, bx, by - 1, 1).e + phat(bx, by - 1), this.sai(k, bx, by + 1, 1).e + phat(bx, by + 1));
    const tin = tam.khop;
    if (tin >= NGUONG_DO) {
      // Vật bị che MỘT PHÍA ⇒ theo trục đó sai khác PHẲNG trên cả một khoảng: mọi vị trí lùi về phía bị che có cùng sai khác
      // (phần mẫu thò ra nằm trên nền hay trên vật che đều bị cắt ở T). Vị trí thật là MỘT ĐẦU của khoảng phẳng — đầu đi theo
      // mép vật còn thấy; đầu kia đứng yên theo mép vật che ⇒ chọn đầu gần DỰ ĐOÁN. (Đo 21/12: lấy điểm thấp nhất trong khoảng
      // phẳng ⇒ khung bám đứng yên, sai 10–17 px khi vật chui vào / ra khỏi cột.)
      const doTruc = (truc: 'x' | 'y', goc: number, du: number, le0: number): { v: number; ro: boolean } => {
        const e = (v: number): number => (truc === 'x' ? this.sai(k, v, by, 1).e : this.sai(k, bx, v, 1).e);
        const doc3 = Math.max(e(goc + 3), e(goc - 3)) - tam.e;
        const tol = Math.max(0.008 * T, 0.25 * Math.max(doc3, this.doc[truc] * Math.sqrt(tin / Math.max(0.2, this.tinRo))));
        let lo = goc; let hi = goc;
        for (let v = goc - 1; v >= goc - R; v -= 1) { if (e(v) > tam.e + tol) break; lo = v; }
        for (let v = goc + 1; v <= goc + R; v += 1) { if (e(v) > tam.e + tol) break; hi = v; }
        if (hi - lo < 3) { this.ben[truc] = null; this.doc[truc] = 0.7 * this.doc[truc] + 0.3 * doc3; this.tinRo = 0.7 * this.tinRo + 0.3 * tin; return { v: goc + le0, ro: true }; }
        const b = this.ben[truc] ?? (Math.abs(lo - du) <= Math.abs(hi - du) ? 'lo' : 'hi');
        this.ben[truc] = b;
        // Mép thật = điểm gãy giữa mức phẳng và đoạn dốc. Video thật nhoè mép (mã hoá, chroma) ⇒ sai khác bắt đầu tăng sớm
        // 2–3 px trước mép (đo 21/12 trên bam.mp4) ⇒ ngoại suy đoạn dốc tuyến tính (2–4 px ngoài đầu) về mức phẳng.
        const dau = b === 'lo' ? lo : hi; const huong = b === 'lo' ? -1 : 1;
        let phang = 0; let dem = 0;
        for (let v = lo; v <= hi; v += 1) { phang += e(v); dem += 1; }
        phang /= Math.max(1, dem);
        const e2 = e(dau + 2 * huong); const e4 = e(dau + 4 * huong);
        const doc = (e4 - e2) / 2;
        const gay = doc > 1e-6 ? 2 - (e2 - phang) / doc : 0;
        return { v: dau + huong * Math.max(0, Math.min(3, gay)), ro: true };
      };
      const X = doTruc('x', bx, pxD, fx); const Y = doTruc('y', by, pyD, fy);
      const nx = X.v; const ny = Y.v;
      if (X.ro) this.ghiTruc(this.lsX, nx);
      if (Y.ro) this.ghiTruc(this.lsY, ny);
      this.vx = BoBamVat.doc(this.lsX, nx - this.cx); this.vy = BoBamVat.doc(this.lsY, ny - this.cy);
      this.cx = nx; this.cy = ny;
      // Cập nhật màu mẫu chậm trên điểm khớp (đổi sáng / xoay nhẹ); điểm bị che không khớp nên không bị "nhiễm".
      for (let j = 0; j < this.n; j += 1) {
        const X = bx + this.ox[j]; const Y = by + this.oy[j];
        if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
        const i = (Y * this.w + X) * 3; const c = j * 3;
        if (Math.abs(k[i] - this.mau[c]) + Math.abs(k[i + 1] - this.mau[c + 1]) + Math.abs(k[i + 2] - this.mau[c + 2]) >= T / 3) continue;
        this.mau[c] += 0.1 * (k[i] - this.mau[c]); this.mau[c + 1] += 0.1 * (k[i + 1] - this.mau[c + 1]); this.mau[c + 2] += 0.1 * (k[i + 2] - this.mau[c + 2]);
      }
      return { cx: this.cx + this.dcx, cy: this.cy + this.dcy, tin, doDuoc: true };
    }
    // Không tin phép đo ⇒ đi theo dự đoán (bị che hẳn / mất dấu); vận tốc giảm dần để không trôi xa.
    this.cx = pxD; this.cy = pyD; this.vx *= 0.8; this.vy *= 0.8;
    return { cx: this.cx + this.dcx, cy: this.cy + this.dcy, tin, doDuoc: false };
  }
}
