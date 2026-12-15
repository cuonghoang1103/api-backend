/** J3 — dữ liệu mặt nạ renderer gửi cho main lúc xuất: mỗi luồng là danh sách (chỉ số khung PNG, độ dài giây) phủ đúng [0, tổng]. */
import type { HieuUngVung, RotoMeta } from './matNaClip';

export type DoanKhung = Array<{ k: number; dai: number }>;

export interface MatNaXuatVao {
  /** Tầng hiệu ứng của các clip rãnh chính (mỗi hiệu ứng một tầng). */
  tang: Array<{ hu: HieuUngVung; doan: DoanKhung }>;
  /** Vật roto đứng TRƯỚC các lớp "sau người": mặt nạ + các khoảng có vật; `canVision` = vẫn còn chỗ cần Apple Vision tách người. */
  truoc?: { doan: DoanKhung; khoang: Array<{ a: number; b: number }>; canVision: boolean };
  /** Mặt nạ cắt của từng video phủ (theo id). */
  phu: Array<{ id: string; doan: DoanKhung }>;
}

/** Kết quả một lượt roto (SAM 2): chuỗi mặt nạ + số đo tốc độ. `chuaCai` = chưa cài công cụ ⇒ chỉ dùng mặt nạ tay. */
export interface KetQuaRoto {
  ok: boolean; loi?: string; chuaCai?: boolean; roto?: RotoMeta;
  /** Thiếu model (trình quản lý model, shared/moHinh.ts) — renderer mở hộp hỏi tải. */
  thieuMoHinh?: string[];
  do?: { thietBi: string; moHinh: 'tiny' | 'small'; soKhung: number; giayMoiKhung: number; giayLan: number; giayNap: number; giayTong: number; khungVao: [number, number]; khungRa: [number, number]; dienTich: number };
}
