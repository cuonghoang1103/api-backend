/** Mức hiển thị của một người và bộ chữ, thuần dữ liệu (test: muc.test.ts). Máy chủ tính ở src/services/nguoiDung/mucHoSo.ts. */
export type MucHoSo = 'pro' | 'vinh-vien' | 'giang-vien' | 'quan-tri';
export interface CoMuc { muc?: MucHoSo | null; tinh?: boolean | null }
/** Ba phương án khung + tên. `huy-chuong` là mặc định (chủ web chọn 23/12); đổi mặc định ở đúng một chỗ này. */
export type KieuKhung = 'aurora' | 'sao-bang' | 'huy-chuong';
export const KIEU_MAC_DINH: KieuKhung = 'huy-chuong';

export const NHAN_MUC: Record<MucHoSo, { ngan: { vi: string; en: string }; day: { vi: string; en: string } }> = {
  pro: { ngan: { vi: 'PRO', en: 'PRO' }, day: { vi: 'Thành viên Pro', en: 'Pro member' } },
  'vinh-vien': { ngan: { vi: 'PRO vĩnh viễn', en: 'Lifetime PRO' }, day: { vi: 'Thành viên Pro vĩnh viễn', en: 'Lifetime Pro member' } },
  'giang-vien': { ngan: { vi: 'Giảng viên', en: 'Instructor' }, day: { vi: 'Giảng viên', en: 'Instructor' } },
  'quan-tri': { ngan: { vi: 'Quản trị', en: 'Admin' }, day: { vi: 'Quản trị viên', en: 'Administrator' } },
};

const MUC = new Set<string>(Object.keys(NHAN_MUC));
/** Dữ liệu lạ hoặc thiếu ⇒ người thường. Bản backend cũ chỉ có `isPro` ⇒ coi là Pro. */
export function docMuc(o: (CoMuc & { isPro?: boolean | null }) | null | undefined): MucHoSo | null {
  if (o?.muc && MUC.has(o.muc)) return o.muc;
  return o?.isPro ? 'pro' : null;
}

/** Trạng thái gói của CHÍNH người đang xem (GET /pro/status) ⇒ mức. */
export function mucCuaToi(s: { isAdmin?: boolean; effective?: boolean; lifetime?: boolean } | null | undefined): MucHoSo | null {
  if (!s) return null;
  return s.isAdmin ? 'quan-tri' : s.effective ? (s.lifetime ? 'vinh-vien' : 'pro') : null;
}

/** Ảnh nhỏ (danh sách) chạy vài vòng rồi nghỉ; ảnh lớn ở hồ sơ chạy liên tục trên máy có chuột. */
export const NGUONG_LON = 64;
