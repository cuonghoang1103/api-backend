/**
 * MỖI NGƯỜI NGHE MỘT BÀI BẰNG ĐƯỜNG NÀO (đợt 2, 22/12/2026 — Nang-cap-trang-nhac.md mục 5).
 *
 *   tệp trên máy chủ : quản trị · bài chủ máy xác nhận có quyền phát (`coQuyenPhat`) · bài do chính người đó tải lên
 *   YouTube          : bài của người khác đã biết mã video ⇒ trình phát YouTube chính thức, lượt nghe tính cho YouTube
 *   cần tìm          : chưa biết mã video ⇒ không có link; giao diện mời nghe bản tìm được trên YouTube
 */
import { keyBelongsToUser } from '../../storage/uploadService.js';
import type { NguoiNghe } from '../musicAccess.service.js';
import { maYouTube, nguonPhat } from './nguonPhat.js';

export type CachNghe = 'tep' | 'youtube' | 'can-tim';
export interface DongQuyen {
  id: number; localPath: string | null; audioUrl: string | null; publicId: string | null;
  coQuyenPhat: boolean; hocBai: boolean; nguoiThemId: number | null;
}
export const CHON_QUYEN = {
  id: true, localPath: true, audioUrl: true, publicId: true, coQuyenPhat: true, hocBai: true, nguoiThemId: true,
} as const;

/** Thêm phần trả ra giao diện: độ to, ghi công, tâm trạng. */
export const CHON_NGHE = {
  ...CHON_QUYEN, lufs: true, dinhDb: true, giayPhep: true, linkGiayPhep: true, linkNguon: true, tamTrang: true, nguonQuyen: true, maNguon: true,
} as const;
export interface DongNghe extends DongQuyen {
  lufs: number | null; dinhDb: number | null; giayPhep: string | null; linkGiayPhep: string | null; linkNguon: string | null;
  tamTrang: string | null; nguonQuyen: string | null; maNguon: string | null;
}

/** Bài ai cũng nghe được khi học (kể cả khách, ở mọi mức cài đặt) — chỉ khi chủ máy vừa bật cờ vừa xác nhận có quyền phát. */
export const laNhacHoc = (t: Pick<DongQuyen, 'hocBai' | 'coQuyenPhat'>) => t.hocBai && t.coQuyenPhat;

export function duocNgheTep(t: DongQuyen, nguoi: NguoiNghe): boolean {
  if (nguoi.laChu || t.coQuyenPhat) return true;
  if (!nguoi.userId) return false;
  return t.nguoiThemId === nguoi.userId || (t.nguoiThemId === null && !maCuaBai(t) && keyBelongsToUser(t.localPath, nguoi.userId));
}
export const maCuaBai = (t: Pick<DongQuyen, 'audioUrl' | 'publicId'>): string | null => maYouTube(t.audioUrl) ?? maYouTube(t.publicId);

export function cachNghe(t: DongQuyen, nguoi: NguoiNghe): CachNghe {
  const n = nguonPhat(t);
  if (n && (n.loai === 'r2' || n.loai === 'cuc-bo') && duocNgheTep(t, nguoi)) return 'tep';
  return maCuaBai(t) ? 'youtube' : 'can-tim';
}
