/**
 * K3 — làm nét / khử nhiễu / siêu nét của clip (`Clip.net`). Tệp KHÔNG import gì để `duAn.ts` dùng được mà không vòng.
 * Xem `hinhAi.ts` (lệnh `datNet`) và `main/hinhAi.ts` (dựng tệp siêu nét).
 */

export interface NetClip {
  /** Khử nhiễu 0..1 (video quay tối / ISO cao). */
  khuNhieu?: number;
  /** Làm nét 0..1 (tăng tương phản cục bộ, không tạo viền trắng). */
  lamNet?: number;
  /** Siêu nét AI ×2 (Real-ESRGAN trên máy): bản xuất đọc tệp đã phóng nếu đã dựng xong — chưa có thì đọc nguồn như thường. */
  sieuNet?: true;
}

const kep = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const r2 = (x: number) => Math.round(x * 100) / 100;

export function chuanHoaNet(v: unknown): NetClip | undefined {
  if (typeof v !== 'object' || v === null) return undefined;
  const o = v as Record<string, unknown>;
  const so = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? r2(kep(x, 0, 1)) : 0);
  const n: NetClip = {};
  if (so(o.khuNhieu) > 0) n.khuNhieu = so(o.khuNhieu);
  if (so(o.lamNet) > 0) n.lamNet = so(o.lamNet);
  if (o.sieuNet === true) n.sieuNet = true;
  return Object.keys(n).length ? n : undefined;
}

/**
 * Chuỗi lọc ffmpeg của `net` ở cỡ NGUỒN ('' = không có gì). `daSieuNet` = đang đọc tệp siêu nét: mô hình đã khử nhiễu theo
 * mức `khuNhieu` (trộn trọng số) ⇒ bỏ nlmeans để không khử hai lần.
 *
 * nlmeans (s = 1 + 6k, ô 3, vùng tìm 5): đo trên 1080p nhiễu thời gian σ≈22 — PSNR 32,7 ⇒ 40,8 dB, +0,07 s/khung;
 * hqdn3d nhanh hơn (≈ 0 s) nhưng chỉ lên 34–37 dB và có phần thời gian ⇒ khung lẻ xem trước không khớp bản xuất.
 */
export function locNet(n: NetClip | undefined, daSieuNet = false): string {
  if (!n) return '';
  const ds: string[] = [];
  if (n.khuNhieu && !daSieuNet) ds.push(`nlmeans=s=${r2(1 + 6 * n.khuNhieu)}:p=3:r=5`);
  if (n.lamNet) ds.push(`cas=strength=${r2(kep(n.lamNet, 0, 1))}`);
  return ds.join(',');
}

/** Mức khử nhiễu của mô hình siêu nét (0 = giữ hạt, 1 = sạch hẳn) theo `khuNhieu` — bậc 0,25 để tệp dựng sẵn dùng lại được. */
export function mucKhuCuaSieuNet(n: NetClip | undefined): number {
  return Math.round(kep(n?.khuNhieu ?? 0.2, 0, 1) * 4) / 4;
}

export const TIEN_TO_SIEU_NET = '@sn:';

/** Màu nền của XOÁ PHÔNG (đúng màu khâu `tachNguoi` của bản xuất dùng); 'mo' không có màu — nền là chính khung đó làm mờ. */
export const MAU_NEN_XOA_PHONG: Partial<Record<'mo' | 'den' | 'trang' | 'xanh', string>> = { den: '#000000', trang: '#ffffff', xanh: '#00b140' };
