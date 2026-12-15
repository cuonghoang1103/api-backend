/**
 * Preset xuất theo nền tảng: khung + chất lượng + nhãn tên tệp + độ dài khuyên dùng. Dùng ở hộp Xuất (chọn một hoặc
 * nhiều — "xuất nhiều tỉ lệ một lần") và ở công cụ `mo_xuat` của Trợ lý AI.
 */
import type { ChatLuong, KhungXuat } from './duAn';

export type MaPreset = 'tiktok' | 'reels' | 'shorts' | 'youtube' | 'vuong';

export interface PresetXuat {
  ten: string;
  khung: KhungXuat;
  chatLuong: ChatLuong;
  /** Nhãn gắn vào tên tệp: `<tên> [<nhãn>].mp4`. */
  nhan: string;
  /** Độ dài tối đa nền tảng cho phép / khuyên dùng (giây) — chỉ để cảnh báo. */
  toiDa: number;
  goiY: string;
}

export const PRESET_XUAT: Record<MaPreset, PresetXuat> = {
  tiktok: { ten: 'TikTok', khung: '9:16', chatLuong: '1080p', nhan: 'TikTok 9x16', toiDa: 600, goiY: 'Dọc 1080×1920; hook 3 giây đầu, chữ tránh 15% dưới (thanh mô tả).' },
  reels: { ten: 'Instagram / Facebook Reels', khung: '9:16', chatLuong: '1080p', nhan: 'Reels 9x16', toiDa: 180, goiY: 'Dọc 1080×1920, ≤ 3 phút (≤ 90 giây dễ lên Khám phá).' },
  shorts: { ten: 'YouTube Shorts', khung: '9:16', chatLuong: '1080p', nhan: 'Shorts 9x16', toiDa: 180, goiY: 'Dọc 1080×1920, ≤ 3 phút.' },
  youtube: { ten: 'YouTube', khung: '16:9', chatLuong: '1080p', nhan: 'YouTube 16x9', toiDa: 43200, goiY: 'Ngang 1920×1080.' },
  vuong: { ten: 'Bài đăng vuông', khung: '1:1', chatLuong: '1080p', nhan: 'Vuong 1x1', toiDa: 3600, goiY: 'Vuông 1080×1080 cho bảng tin Facebook / Instagram.' },
};

/** Nhãn tên tệp an toàn (main kiểm lại). */
export const laNhanXuat = (v: unknown): v is string => typeof v === 'string' && /^[\p{L}\p{N} x._-]{1,32}$/u.test(v);

/** Cảnh báo độ dài theo preset (null = ổn). */
export function canhBaoDoDai(ma: MaPreset, tong: number): string | null {
  const p = PRESET_XUAT[ma];
  return tong > p.toiDa ? `${p.ten}: bản dựng ${Math.round(tong)} giây dài hơn mức ${p.toiDa} giây.` : null;
}
