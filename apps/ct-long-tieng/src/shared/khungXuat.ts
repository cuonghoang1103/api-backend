/**
 * MAU / LECHKHUNG — chọn ĐÚNG khung mà bản xuất hiện ở một giây dựng, để "khung màu thật" / người tách
 * (main › khungMauThat), khung nháp (main › khungNhap) và `<video>` của khung xem khi DỪNG không lệch bản xuất một khung.
 *
 * Bản xuất (`lenhXuat`): đầu vào clip tua `-ss g` (g = giây nguồn a làm tròn MILI giây — `s3`) rồi `fps=30` làm tròn GẦN
 * NHẤT (nửa khung làm tròn LÊN), rồi `setpts=PTS-STARTPTS`. Bộ lọc `fps` đặt lưới theo khung ĐẦU TIÊN nó nhận (khung nguồn
 * q0 = khung đầu có pts ≥ g, ô lưới n0 = round((q0 − g)·30)), và STARTPTS dời ô n0 về 0 ⇒ ô n của luồng clip lấy khung
 * nguồn CUỐI CÙNG có round((pts − g)·30) ≤ n + n0, tức pts < g + (n + n0 + ½)/30.
 * - Bỏ n0 (MAU vòng 3) ⇒ lệch một khung ở mọi clip có khung nguồn đầu tiên rơi quá nửa khung sau g (đo 16/12, nguồn 30 fps
 *   đều, a = 3,27: khung màu thật lệch 30/30 mốc).
 * - `-t dai` của ffmpeg (đầu vào lẫn đầu ra) đo từ khung ĐẦU TIÊN đọc được, không từ `-ss` ⇒ cửa sổ [ss, ss + dai) thực ra
 *   là [q, q + dai) và lọt thêm khung sau mép (đo: 25 fps, -ss 0.49 -t 0.02 vẫn ra khung 0,52 s) ⇒ phải chặn mép bằng
 *   bộ lọc `trim=end=` (giờ của bộ lọc tính từ `-ss`) — `locCuaSo`.
 */

/** Mốc tua `-ss` mà bản xuất ghi cho giây nguồn `goc` (`lenhXuat › s3`: làm tròn mili giây). */
export const mocTuaXuat = (goc: number): number => Math.round(goc * 1000) / 1000;

/** Làm tròn gần nhất, nửa khung lên — như `fps` của ffmpeg (AV_ROUND_NEAR_INF, số dương). */
const lamTron = (x: number) => Math.floor(x + 0.5 + 1e-6);
/**
 * Ô khung (0 = khung đầu clip) chứa giây dựng `tn − a`. Dung sai 1e-3 khung (≈ 33 µs ở 30 fps): giây dựng thường được đổi
 * NGƯỢC từ `<video>.currentTime`, mà Chromium chỉ giữ tới micro giây — đo 16/12: ⌥→ từ 0,5 s ⇒ tua 2,553333 s, đọc lại ra
 * giây dựng 0,533333 ⇒ (×30) 15,99999 ⇒ ô 15 thay vì 16 ⇒ khung xem đứng im một lần bấm.
 */
const oTai = (a: number, tn: number, fps: number) => Math.max(0, Math.floor((tn - a) * fps + 1e-3));

/** Ô lưới của khung nguồn đầu tiên sau mốc tua: `d0` = pts khung đầu − mốc tua (giây, `showinfo` sau `-ss`). */
export const oKhungDau = (d0: number, fps = 30): number => lamTron(Math.max(0, d0) * fps);

/** Chặn mép cửa sổ trước 20 µs: khung ĐÚNG ở mép (nửa khung, làm tròn lên) thuộc ô sau; khung cách mép 66 µs (Pocket 29,97) vẫn thuộc ô này. */
const CHAN_MEP = 2e-5;

export interface TuyCuaSo {
  /** Ô lưới khung đầu (`oKhungDau`) — 0 = coi khung đầu nằm đúng mốc tua (luồng đã STARTPTS trước `fps`, vd video phủ). */
  n0?: number;
  /** Mốc tua thật của bản xuất (mặc định = a). Ô khung tính theo a (giờ dựng), mép cửa sổ theo mốc tua. */
  moc?: number;
  fps?: number;
  /** Độ dài cửa sổ đọc (giây). */
  D?: number;
  /**
   * KHUNG043 — ô khung trong luồng clip (0 = khung đầu clip) đã biết sẵn (`oKhungChuoi`): bỏ qua `tn`. Chuỗi clip nối thẳng
   * thì ô khung của clip thứ 2 trở đi KHÔNG suy được từ giây nguồn (mép clip bản xuất nằm trên lưới khung của cả bài).
   */
  o?: number;
  /** KHUNG043 — tốc độ KHÔNG ĐỔI của clip (≠ 1 ⇒ cần `o` + `d0`). */
  v?: number;
  /** Lệch (giây) của khung nguồn đầu tiên sau mốc tua (`lechKhungDau`) — clip đổi tốc độ đặt lưới khung theo chính khung đó. */
  d0?: number;
  /** Giới hạn giây nguồn: luồng clip của bản xuất không có khung ≥ han (`khungChuoi.ts › hanNguon`). */
  han?: number;
  /**
   * KHUNG047 — luồng hình của clip theo đúng nhánh tốc độ bản xuất dựng (`luongHinh`): có ⇒ mép tính bằng mô hình chung
   * (đường cong tốc độ, tay cầm chuyển cảnh…), `o` là ô trong LUỒNG (gồm tay cầm), `moc`/`d0` là của mốc tua đầu luồng.
   */
  luong?: LuongHinh;
}

/**
 * KHUNG047 — luồng HÌNH của clip sau bước tốc độ (`lenhXuat › nhanh`), nói bằng giờ T của đầu vào (giây kể từ mốc tua `-ss`)
 * và giờ u của luồng ngay trước `fps`:
 * - `tron`: cả đầu vào, tốc độ 1, không lọc ⇒ u = T.
 * - `mot` : `trim` + `setpts=(PTS-STARTPTS)/v` ⇒ u = (T − T₀)/v, T₀ = khung đầu đọc được (≥ tu).
 * - `khuc`: nhiều đoạn tốc độ (đường cong, tay cầm chuyển cảnh khác tốc độ) ⇒ MỘT `setpts` tuyến tính từng khúc, không
 *   STARTPTS: u = o + (T − tu)/v trong khúc [tu, den). Bản xuất trước 0.4.7 cắt–nối (concat) các đoạn ≥ 0,2 s — concat tính
 *   độ dài đoạn theo khung cuối ⇒ mỗi chỗ đổi tốc độ hụt/thừa tới một khung, không mô hình được.
 */
export type LuongHinh =
  | { kieu: 'tron' }
  | { kieu: 'mot'; tu: number; den: number; v: number }
  | { kieu: 'khuc'; khuc: Array<{ tu: number; den: number; v: number; o: number }> };

/** Đoạn (giây đầu vào) ⇒ luồng hình — CÙNG một quyết định cho bản xuất (`lenhXuat › nhanh`) và mô hình khung. */
export function luongHinh(phan: Array<{ tu: number; den: number; v: number; cam?: boolean }>, len: number): LuongHinh {
  // Số làm tròn mili giây NGAY Ở ĐÂY: bộ lọc của bản xuất ghi đúng các số này (s3) ⇒ mô hình và ffmpeg cùng một phép tính.
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const ph: Array<{ tu: number; den: number; v: number; cam?: boolean }> = [];
  for (const p of phan) {
    if (p.den - p.tu <= 1e-4) continue;
    const x = { ...p, tu: r3(p.tu), den: r3(p.den), v: r3(p.v) };
    const truoc = ph[ph.length - 1];
    // Đoạn liền nhau CÙNG tốc độ (tay cầm chuyển cảnh của clip tốc độ không đổi) ⇒ một đoạn: hình y hệt, lệnh gọn như cũ.
    if (truoc && truoc.v === x.v && !!truoc.cam === !!x.cam && Math.abs(truoc.den - x.tu) < 1e-6) truoc.den = x.den;
    else ph.push(x);
  }
  if (ph.length <= 1) {
    const p = ph[0] ?? { tu: 0, den: len, v: 1 };
    if (p.tu < 1e-4 && p.v === 1 && !p.cam) return { kieu: 'tron' };
    return { kieu: 'mot', tu: p.tu, den: p.den, v: p.v };
  }
  let o = 0;
  return { kieu: 'khuc', khuc: ph.map((p) => { const x = { tu: p.tu, den: p.den, v: p.v, o: r3(o) }; o += (p.den - p.tu) / p.v; return x; }) };
}

/** Khúc chứa giờ đầu vào T (ngoài hai đầu ⇒ khúc đầu / cuối, kéo dài thẳng). */
const khucT = (k: Array<{ tu: number; den: number; v: number; o: number }>, T: number) => k.find((x) => T < x.den) ?? k[k.length - 1];
const khucU = (k: Array<{ tu: number; den: number; v: number; o: number }>, u: number) => k.find((x) => u < x.o + (x.den - x.tu) / x.v) ?? k[k.length - 1];

/** u (giây luồng trước `fps`) của khung có giờ đầu vào T; `T0` = giờ khung đầu đọc được. */
export function uLuong(l: LuongHinh, T: number, T0: number): number {
  if (l.kieu === 'tron') return T;
  if (l.kieu === 'mot') return (T - T0) / l.v;
  const x = khucT(l.khuc, T);
  return x.o + (T - x.tu) / x.v;
}
/** Ngược của `uLuong`. */
export function tLuong(l: LuongHinh, u: number, T0: number): number {
  if (l.kieu === 'tron') return u;
  if (l.kieu === 'mot') return T0 + u * l.v;
  const x = khucU(l.khuc, u);
  return x.tu + (u - x.o) * x.v;
}
/** Tốc độ lớn nhất của luồng (cửa sổ đọc phải phủ đủ một ô khung nguồn). */
export const tocMaxLuong = (l: LuongHinh): number => (l.kieu === 'tron' ? 1 : l.kieu === 'mot' ? l.v : Math.max(...l.khuc.map((x) => x.v)));
/** Giới hạn giờ đầu vào: `tron` ⇒ `-t len` đo từ khung đầu (T0 + len); còn lại ⇒ `trim=end=den`. */
export const hanLuong = (l: LuongHinh, T0: number, len: number): number => (l.kieu === 'tron' ? T0 + len : l.kieu === 'mot' ? l.den : l.khuc[l.khuc.length - 1].den);

/**
 * Mép (giờ ĐẦU VÀO) của ô m của luồng clip: `fps` đặt ô đầu ở round(u(T0)·fps) (lưới tuyệt đối của u — `mot` có STARTPTS ⇒ 0)
 * và ô k lấy khung cuối có round(u·fps) ≤ k ⇒ u < (k + ½)/fps ⇒ mép = T của u = (k0 + m + ½)/fps.
 */
export function mepLuong(l: LuongHinh, m: number, T0: number, fps = 30): number {
  const k0 = l.kieu === 'mot' ? 0 : lamTron(uLuong(l, T0, T0) * fps);
  return tLuong(l, (k0 + m + 0.5) / fps, T0);
}

/**
 * Mép phải (giây nguồn) của ô khung bản xuất: khung bản xuất = khung nguồn CUỐI có pts < mép.
 * - Tốc độ 1: `fps` đặt lưới theo khung đầu sau mốc tua (ô n0) ⇒ g + (m + n0 + ½)/fps.
 * - Tốc độ v ≠ 1 (KHUNG043, đo bằng bản xuất thật): `trim,setpts=(PTS-STARTPTS)/v` ĐƯA khung đầu q0 về 0 TRƯỚC `fps` ⇒ lưới
 *   tính từ chính q0, mỗi ô dài v/fps giây nguồn ⇒ q0 + v·(m + ½)/fps.
 */
export function mepKhungXuat(a: number, tn: number, tuy: TuyCuaSo = {}): number {
  const fps = tuy.fps ?? 30;
  const g = tuy.moc ?? a;
  const v = tuy.v ?? 1;
  const m = tuy.o ?? oTai(a, tn, fps);
  if (tuy.luong) {
    const T0 = Math.max(0, tuy.d0 ?? 0);
    const mepL = g + mepLuong(tuy.luong, m, tuy.luong.kieu === 'mot' ? Math.max(T0, tuy.luong.tu) : T0, fps);
    return tuy.han === undefined ? mepL : Math.min(mepL, tuy.han);
  }
  const mep = Math.abs(v - 1) > 1e-9 ? g + Math.max(0, tuy.d0 ?? 0) + (v * (m + 0.5)) / fps : g + (m + (tuy.n0 ?? 0) + 0.5) / fps;
  return tuy.han === undefined ? mep : Math.min(mep, tuy.han);
}

/**
 * KHUNG043 — mép clip của bản xuất nằm trên LƯỚI KHUNG CỦA CẢ BÀI: clip bắt đầu ở giây dựng S chiếm từ ô `oDauClip(S)`
 * (`lenhXuat` cắt luồng mỗi clip đúng K_{i+1} − K_i khung). Trước đây mỗi clip tự làm tròn số khung của mình ⇒ 4 clip
 * 1,01 s ra hình 4,00 s, tiếng 4,04 s, clip thứ 4 trôi gần một khung khỏi tiếng và khỏi khung xem.
 */
export const oDauClip = (S: number, fps = 30): number => lamTron(S * fps);

/**
 * KHUNG047 — offset (giây) ghi cho xfade ở chỗ nối có mốc `nua` = nối − d/2: ĐÚNG MÉP ô oDauClip(nua). xfade bắt đầu trộn ở
 * khung đầu tiên có pts ≥ offset ⇒ làm tròn mili giây XUỐNG (s3 làm tròn gần nhất có thể vượt mép: 38/30 = 1,26667 ⇒ 1,267
 * ⇒ trộn từ ô 39).
 */
export const offsetXfade = (nua: number, fps = 30): number => Math.floor((oDauClip(nua, fps) * 1000) / fps + 1e-6) / 1000;

/** Số khung bản xuất của mỗi clip trong chuỗi nối thẳng có độ dài timeline `dai` (tổng = `oDauClip(tổng)`). */
export function soKhungClip(dai: number[], fps = 30): number[] {
  let s = 0;
  return dai.map((d) => { const k0 = oDauClip(s, fps); s += d; return oDauClip(s, fps) - k0; });
}

/**
 * Ô khung bản xuất ở giây dựng T ⇒ clip `i` + ô `m` trong luồng của clip (chuỗi nối thẳng). Ô của T: floor(T·fps) (dung sai
 * như `oTai`); clip là clip có ô đó — có thể KHÁC clip mà timeline đặt T vào khi T rơi trong nửa khung quanh mép clip.
 */
export function oKhungChuoi(dai: number[], T: number, fps = 30): { i: number; m: number } | null {
  if (!dai.length) return null;
  const N = soKhungClip(dai, fps);
  const tong = N.reduce((x, y) => x + y, 0);
  const k = Math.min(Math.max(0, Math.floor(T * fps + 1e-3)), Math.max(0, tong - 1));
  let K = 0;
  let chon: { i: number; m: number } | null = null;
  for (let i = 0; i < N.length; i += 1) {
    if (N[i] > 0 && k >= K) chon = { i, m: k - K };
    K += N[i];
  }
  return chon ?? { i: 0, m: 0 };
}

/**
 * Cửa sổ đọc (giây nguồn): `-ss ss -t dai -i tệp` + bộ lọc `locCuaSo(cs)` ở đầu chuỗi ⇒ khung CUỐI CÙNG ra là khung bản
 * xuất ở ô chứa giây nguồn `tn` (clip bắt đầu ở giây nguồn `a`).
 */
export function cuaSoKhungXuat(a: number, tn: number, tuy: TuyCuaSo = {}): { ss: number; dai: number } {
  const g = tuy.moc ?? a;
  const het = mepKhungXuat(a, tn, tuy);
  const ss = Math.max(g, het - (tuy.D ?? 0.1) * Math.max(1, tuy.luong ? tocMaxLuong(tuy.luong) : tuy.v ?? 1));
  return { ss, dai: het - ss };
}

/** Bộ lọc giữ khung có giờ < dai (giờ bộ lọc tính từ `-ss`) — đặt ngay sau `[i:v]` của đầu vào đọc cửa sổ. */
export const locCuaSo = (cs: { dai: number }): string => `trim=end=${Math.max(0, cs.dai - CHAN_MEP).toFixed(6)}`;

/**
 * Giây nguồn để tua `<video>` của khung xem khi DỪNG: trình duyệt hiện khung có pts ≤ currentTime lớn nhất ⇒ đặt ngay trước
 * mép cửa sổ của bản xuất là ra đúng khung bản xuất (không cần biết pts từng khung). Cần nguồn giữ nguyên pts (proxy
 * `-fps_mode passthrough`, xem `tuLieu.ts › lenhProxy`).
 */
export function giayXemKhungXuat(a: number, tn: number, n0: number, fps = 30, tuy: Omit<TuyCuaSo, 'n0' | 'fps' | 'moc'> = {}): number {
  return mepKhungXuat(a, tn, { ...tuy, n0, fps, moc: mocTuaXuat(a) }) - CHAN_MEP;
}

/** Khung bản xuất chọn (pts tuyệt đối) trong danh sách pts nguồn — mô phỏng `-ss s3(a)` + `fps` + STARTPTS; để test. */
export function khungXuatTai(pts: number[], a: number, tn: number, fps = 30): number | null {
  const g = mocTuaXuat(a);
  const sau = pts.filter((p) => p >= g - 1e-9).sort((x, y) => x - y);
  if (!sau.length) return null;
  const n = oTai(a, tn, fps) + lamTron((sau[0] - g) * fps);
  let chon: number | null = null;
  for (const p of sau) if (lamTron((p - g) * fps) <= n) chon = p;
  return chon;
}
