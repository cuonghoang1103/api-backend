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
}

/**
 * Cửa sổ đọc (giây nguồn): `-ss ss -t dai -i tệp` + bộ lọc `locCuaSo(cs)` ở đầu chuỗi ⇒ khung CUỐI CÙNG ra là khung bản
 * xuất ở ô chứa giây nguồn `tn` (clip bắt đầu ở giây nguồn `a`).
 */
export function cuaSoKhungXuat(a: number, tn: number, tuy: TuyCuaSo = {}): { ss: number; dai: number } {
  const fps = tuy.fps ?? 30;
  const g = tuy.moc ?? a;
  const n = oTai(a, tn, fps) + (tuy.n0 ?? 0);
  const het = g + (n + 0.5) / fps;
  const ss = Math.max(g, het - (tuy.D ?? 0.1));
  return { ss, dai: het - ss };
}

/** Bộ lọc giữ khung có giờ < dai (giờ bộ lọc tính từ `-ss`) — đặt ngay sau `[i:v]` của đầu vào đọc cửa sổ. */
export const locCuaSo = (cs: { dai: number }): string => `trim=end=${Math.max(0, cs.dai - CHAN_MEP).toFixed(6)}`;

/**
 * Giây nguồn để tua `<video>` của khung xem khi DỪNG: trình duyệt hiện khung có pts ≤ currentTime lớn nhất ⇒ đặt ngay trước
 * mép cửa sổ của bản xuất là ra đúng khung bản xuất (không cần biết pts từng khung). Cần nguồn giữ nguyên pts (proxy
 * `-fps_mode passthrough`, xem `tuLieu.ts › lenhProxy`).
 */
export function giayXemKhungXuat(a: number, tn: number, n0: number, fps = 30): number {
  const n = oTai(a, tn, fps) + n0;
  return mocTuaXuat(a) + (n + 0.5) / fps - CHAN_MEP;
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
