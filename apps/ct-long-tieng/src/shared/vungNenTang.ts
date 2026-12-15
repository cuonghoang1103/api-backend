/**
 * MỘT bảng vùng UI nền tảng trên khung dọc 9:16 — phần khung bị nút / chữ của app che. Mọi chỗ cần "vùng an toàn"
 * đọc ở đây: mẫu motion + caption (`thuVienMotion.ts`, `chuDongLoi.ts`), phụ đề đốt (`ve.ts › boTriPhuDe`), né chồng
 * (`danKhung.ts`) và Soát trước khi giao (`soatBanXuat.ts`). Trước K4b ba chỗ giữ ba bộ số khác nhau (mẫu cho chữ tới
 * 88 % bề ngang trong khi Soát cấm từ 85 % ⇒ mẫu vừa chèn đã bị Soát báo tràn).
 *
 * Số đo (phân số khung 1080×1920, đo/ước 12/2026, cần đo lại khi app đổi giao diện):
 * - TikTok: thanh "Đang follow / Dành cho bạn" + nút live ở trên; cột avatar · tim · bình luận · lưu · chia sẻ bên phải
 *   (≈ 120–160 px); tên tài khoản + chú thích + nhạc ở dưới (≈ 300–380 px). Đối chiếu khung "safe zone" của TikTok
 *   Creative Center (quảng cáo In-Feed) và ảnh chụp app.
 * - Reels (Instagram): thanh trên + camera ≈ 210–230 px; cột tim · bình luận · gửi · âm thanh bên phải; tên + chú thích ở
 *   dưới ≈ 380 px (Meta khuyên quảng cáo Reels chừa 14 % trên, 35 % dưới vì thêm nút CTA — video thường không có nút đó).
 * - Shorts (YouTube): ô tìm kiếm / camera ở trên; cột like · dislike · bình luận · chia sẻ · remix bên phải; tiêu đề +
 *   kênh + nút đăng ký ở dưới ≈ 330 px.
 * Vùng chung = lấy cạnh LỚN NHẤT của ba nền tảng (một bản xuất đăng được cả ba nơi).
 */

export type NenTang = 'tiktok' | 'reels' | 'shorts';

export interface VungUi {
  /** Phần khung bị che ở mỗi cạnh (0..1). */
  tren: number;
  duoi: number;
  phai: number;
  trai: number;
  ten: string;
  ghiChu: string;
}

export const VUNG_UI_NEN_TANG: Record<NenTang, VungUi> = {
  tiktok: { ten: 'TikTok', tren: 0.1, duoi: 0.2, phai: 0.15, trai: 0.04, ghiChu: 'tab trên · cột nút phải · tên + chú thích + nhạc dưới' },
  reels: { ten: 'Reels', tren: 0.12, duoi: 0.2, phai: 0.13, trai: 0.04, ghiChu: 'thanh trên + camera · cột nút phải · tên + chú thích dưới' },
  shorts: { ten: 'Shorts', tren: 0.1, duoi: 0.18, phai: 0.14, trai: 0.04, ghiChu: 'tìm kiếm trên · cột nút phải · tiêu đề + kênh + Đăng ký dưới' },
};

/** Hợp ba nền tảng (cạnh lớn nhất) — dùng cho mọi bản xuất dọc. */
export const VUNG_UI_DOC_CHUNG = (() => {
  const ds = Object.values(VUNG_UI_NEN_TANG);
  const m = (k: 'tren' | 'duoi' | 'phai' | 'trai') => Math.max(...ds.map((v) => v[k]));
  return { tren: m('tren'), duoi: m('duoi'), phai: m('phai'), trai: m('trai') } as const;
})();

/** Lề an toàn của khung KHÔNG dọc (TV/web cắt mép, chữ không dính mép). */
const LE_VUONG = { x: 0.06, tren: 0.07, duoi: 0.1 };
const LE_NGANG = { x: 0.05, tren: 0.06, duoi: 0.06 };

export interface Vung { x0: number; x1: number; y0: number; y1: number }

/** Khung có tính là dọc (áp vùng UI TikTok/Reels/Shorts) không. */
export const laKhungDoc = (R: number): boolean => R < 0.8;

/** Vùng an toàn (phân số khung) theo tỉ lệ rộng/cao R. */
export function vungAnToanTiLe(R: number): Vung {
  if (laKhungDoc(R)) {
    const u = VUNG_UI_DOC_CHUNG;
    return { x0: u.trai, x1: 1 - u.phai, y0: u.tren, y1: 1 - u.duoi };
  }
  const l = R < 1.2 ? LE_VUONG : LE_NGANG;
  return { x0: l.x, x1: 1 - l.x, y0: l.tren, y1: 1 - l.duoi };
}

/** Bề rộng dùng được cho khối chữ CĂN GIỮA khung (tâm x = 0,5) — vùng dọc lệch phải nên hẹp hơn x1 − x0. */
export function rongGiuaAnToan(R: number): number {
  const v = vungAnToanTiLe(R);
  return 2 * Math.min(0.5 - v.x0, v.x1 - 0.5);
}
