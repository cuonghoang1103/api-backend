/**
 * Hợp đồng cầu của LỊCH ĐĂNG BÀI (đợt N): `window.ctlt.dangBai.*`. Kênh riêng (không chen vào KENH chung).
 * Token / secret KHÔNG BAO GIỜ đi chiều main ⇒ renderer: chỉ `TomTatKetNoi`. Client ID / secret chỉ đi chiều
 * renderer ⇒ main một lần (người dùng dán) rồi vào Keychain.
 */
import type { BaiDang, NenTang, ThayDoiBai } from './dangBai';

export const KENH_DANG_BAI = {
  ds: 'ctlt:dang-bai:ds',
  themBanXuat: 'ctlt:dang-bai:them-ban-xuat',
  themTep: 'ctlt:dang-bai:them-tep',
  dsThuVien: 'ctlt:dang-bai:ds-thu-vien',
  sua: 'ctlt:dang-bai:sua',
  xoa: 'ctlt:dang-bai:xoa',
  vietAi: 'ctlt:dang-bai:viet-ai',
  dsAnh: 'ctlt:dang-bai:ds-anh',
  moPhieu: 'ctlt:dang-bai:mo-phieu',
  duyet: 'ctlt:dang-bai:duyet',
  dangNgay: 'ctlt:dang-bai:dang-ngay',
  xepLich: 'ctlt:dang-bai:xep-lich',
  thuLai: 'ctlt:dang-bai:thu-lai',
  datUngDung: 'ctlt:dang-bai:dat-ung-dung',
  ketNoi: 'ctlt:dang-bai:ket-noi',
  ngat: 'ctlt:dang-bai:ngat',
  launchd: 'ctlt:dang-bai:launchd',
  mcp: 'ctlt:dang-bai:mcp',
  touchId: 'ctlt:dang-bai:touch-id',
  doi: 'ctlt:dang-bai:doi',
} as const;

export type NhomKetNoi = 'google' | 'meta' | 'tiktok';
export interface TomTatKetNoiIpc { coUngDung: boolean; ketNoi: boolean; ten: string | null; phu: string | null; cong: number | null; luuDuoc: boolean }

export interface TrangThaiDangBai {
  bai: BaiDang[];
  ketNoi: Record<NhomKetNoi, TomTatKetNoiIpc>;
  /** cuongthai.com dùng chính mã kết nối `ctlt_` của app. */
  cuongThai: { ketNoi: boolean };
  launchd: { bat: boolean; plist: string; hoTro: boolean };
  canMayBat: Array<{ id: string; nt: NenTang; gio: number }>;
  /** URL phát được (`ctlt-media://`) của từng bài — để xem video ở màn duyệt. */
  url: Record<string, string>;
  mock: boolean;
  /** Touch ID khi duyệt (tuỳ chọn, mặc định tắt). */
  touchId: { bat: boolean; coDuoc: boolean };
}

export interface BanXuatChon { mucId: string; tieuDe: string; tep: string; url: string; luc: number; daTrongHang: boolean }
export interface AnhBiaChon { ma: string; nhan: string; url: string; doc: boolean }
type Kq = { ok: boolean; loi?: string };

export interface DangBaiApi {
  ds(): Promise<TrangThaiDangBai>;
  dsThuVien(): Promise<BanXuatChon[]>;
  themBanXuat(ds: Array<{ mucId: string; tep: string }>): Promise<Kq & { them?: number; trung?: number }>;
  /** Kéo thả tệp / thư mục (đường dẫn lấy trong preload). Chỉ nhận bản xuất nằm trong thư viện. */
  themTep(tep: FileList | File[]): Promise<Kq & { them?: number; trung?: number }>;
  sua(id: string, td: ThayDoiBai): Promise<Kq & { veChoDuyet?: boolean }>;
  xoa(id: string): Promise<Kq>;
  vietAi(ids: string[], model?: string): Promise<Kq & { xong?: number }>;
  dsAnh(id: string): Promise<AnhBiaChon[]>;
  moPhieu(ids: string[]): Promise<{ ma: string; het: number }>;
  /** Duyệt lô — main đòi cú bấm/phím thật trong cửa sổ RỒI mở hộp thoại native xác nhận (CDP không bấm được); Huỷ ⇒ không duyệt. */
  duyet(ma: string, ids: string[]): Promise<Kq & { daDuyet?: string[]; tuChoi?: Array<{ id: string; loi: string }> }>;
  dangNgay(ma: string, id: string): Promise<Kq>;
  xepLich(ids: string[], o: { gio: number; phut: number; cachNgay?: number }): Promise<Kq>;
  thuLai(id: string, nt: NenTang): Promise<Kq>;
  datUngDung(nhom: NhomKetNoi, o: { clientId?: string; clientSecret?: string; cong?: number }): Promise<Kq>;
  ketNoi(nhom: NhomKetNoi): Promise<Kq & { ten?: string }>;
  ngat(nhom: NhomKetNoi): Promise<Kq>;
  launchd(bat: boolean): Promise<Kq>;
  datTouchId(bat: boolean): Promise<Kq>;
  /** Công cụ MCP hang_dang_bai (xem / them / sua) — KHÔNG duyệt / đăng. */
  mcp(o: unknown): Promise<{ ketQua?: unknown; loi?: string }>;
  onDoi(cb: () => void): () => void;
}
