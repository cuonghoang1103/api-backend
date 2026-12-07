/**
 * ============================================================
 * Code Lab — "Luyện phỏng vấn" kiểu LeetCode (07/12/2026) — phần THUẦN
 * ============================================================
 *
 * Trang `/code-lab/phong-van`: bảng mọi đề thuật toán + lộ trình theo dạng + bài mỗi ngày
 * + chuỗi ngày (streak) + lịch hoạt động 12 tuần. KHÔNG thêm bảng: mọi số đọc từ
 * `code_submissions` (lượt nộp, `accepted`, `ms`) và `code_progress` (SOLVED/IN_PROGRESS,
 * `solved_at` — bài "tự chấm trên máy" như CSD201 chỉ có cột này).
 *
 * Tệp này là phần không đụng CSDL (test: `codeLab.phongVan.test.ts`); phần đọc CSDL ở
 * `codeLab.phongVan.service.ts`.
 *
 * Giờ VN = UTC+7 cố định (Việt Nam không có giờ mùa hè) ⇒ cộng 7 giờ rồi cắt ngày, không
 * cần thư viện múi giờ. "Ngày" luôn là chuỗi `YYYY-MM-DD` theo giờ VN.
 */

/** Bộ đề của khu phỏng vấn — thứ tự = thứ tự tab. Đề "bài mỗi ngày" lấy từ bộ ĐẦU (có máy chấm trên web). */
export const PHONG_VAN_TRACKS: readonly string[] = Object.freeze(['dsa-interview-practice', 'csd201-practice']);

const LECH_VN_MS = 7 * 60 * 60 * 1000;
const MOT_NGAY_MS = 24 * 60 * 60 * 1000;

/** Ngày (giờ VN) của một thời điểm: `YYYY-MM-DD`. */
export function ngayVN(d: Date | number): string {
  const t = typeof d === 'number' ? d : d.getTime();
  return new Date(t + LECH_VN_MS).toISOString().slice(0, 10);
}

/** Cộng/trừ `n` ngày vào chuỗi `YYYY-MM-DD` (tính trên lịch, không theo múi giờ máy). */
export function congNgay(ngay: string, n: number): string {
  const t = Date.parse(`${ngay}T00:00:00Z`);
  return new Date(t + n * MOT_NGAY_MS).toISOString().slice(0, 10);
}

/** FNV-1a 32 bit — băm ổn định, không phụ thuộc phiên bản Node. */
function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * Bài mỗi ngày — TẤT ĐỊNH theo ngày: cùng ngày, mọi người, mọi lần tải trang ra cùng một đề.
 * `ids` được sắp tăng dần trước khi chọn ⇒ thứ tự truy vấn không ảnh hưởng. Thêm đề mới thì
 * đề của các ngày SAU có thể đổi (chấp nhận được: không ai lưu "đề hôm qua").
 * Né ô băm của hôm qua khi có ≥ 2 đề (trùng ô ⇒ lùi sang ô kế) ⇒ hiếm khi hai ngày liền cùng đề.
 */
export function chonBaiNgay(ngay: string, ids: readonly number[]): number | null {
  if (!ids.length) return null;
  const ds = [...new Set(ids)].sort((a, b) => a - b);
  const o = (n: string) => fnv1a(`ctw-daily:${n}`) % ds.length;
  let i = o(ngay);
  if (ds.length > 1 && i === o(congNgay(ngay, -1))) i = (i + 1) % ds.length;
  return ds[i];
}

export interface ChuoiNgay {
  /** Chuỗi đang chạy: tính tới HÔM NAY nếu hôm nay đã đạt, không thì tới hôm qua (chưa đứt). */
  hienTai: number;
  /** Chuỗi dài nhất từng có. */
  daiNhat: number;
  /** Hôm nay đã có lượt đạt chưa. */
  homNayXong: boolean;
}

/** Streak từ tập ngày (giờ VN) có ít nhất một lượt nộp ĐẠT. */
export function tinhChuoi(ngays: Iterable<string>, homNay: string): ChuoiNgay {
  const tap = new Set(ngays);
  const homNayXong = tap.has(homNay);
  let hienTai = 0;
  let d = homNayXong ? homNay : congNgay(homNay, -1);
  while (tap.has(d)) { hienTai++; d = congNgay(d, -1); }

  let daiNhat = 0;
  for (const n of tap) {
    if (tap.has(congNgay(n, -1))) continue; // không phải đầu chuỗi
    let dai = 0;
    let x = n;
    while (tap.has(x)) { dai++; x = congNgay(x, 1); }
    if (dai > daiNhat) daiNhat = dai;
  }
  return { hienTai, daiNhat: Math.max(daiNhat, hienTai), homNayXong };
}

/**
 * Cửa sổ lịch hoạt động: 12 tuần trọn (cột = tuần bắt đầu THỨ HAI) + tuần hiện tại tới hôm nay.
 * Trả ngày đầu (thứ Hai của 12 tuần trước) — client dựng lưới từ đó tới hôm nay.
 */
export function batDauLich(homNay: string, soTuan = 12): string {
  const thu = new Date(`${homNay}T00:00:00Z`).getUTCDay(); // 0 = CN
  const veThuHai = (thu + 6) % 7;
  return congNgay(homNay, -veThuHai - (soTuan - 1) * 7);
}

/** Tỉ lệ đạt (%), làm tròn 1 chữ số; chưa có lượt nộp ⇒ null. */
export function tiLeDat(dat: number, tong: number): number | null {
  if (!tong) return null;
  return Math.round((dat * 1000) / tong) / 10;
}
