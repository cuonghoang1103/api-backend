/** Dữ liệu giáo trình của một bài — dùng chung cho bảng `lesson_previews`, tệp `content/lesson-preview/*.json` và API. */
import type { Mau } from '../toMau/toMauLenh.js';

/** Một mảnh chữ có nghĩa: `v` là màu nghĩa (`''` = chữ thường). */
export interface ManhNghia { v: Mau; t: string; nghia?: string }

/** Chữ log/lệnh viết thẳng thành chuỗi thì máy chủ tự tô; viết thành mảnh khi cần chỉ rõ màu. */

/** Chạy lệnh nhiều lần, so lệnh sai và lệnh đúng. `ketQua[i]` = kết quả hiện ra ở lần chạy thứ i+1. */
export interface KhoiLenh {
  kieu: 'lenh';
  nhan?: string;
  sac?: 'xa' | 'ok';
  /** Lệnh đúng như chép dán (nhiều dòng được). */
  lenh: string;
  /** Bản trình bày dễ đọc của cùng lệnh, đã tách màu (vd awk trải ra nhiều dòng). Nút Chép luôn chép `lenh`. */
  hien?: ManhNghia[] | string;
  ketQua: string[][];
  /** Tô cả kết quả một màu (dòng cảnh báo do chính lệnh in ra). */
  sacKetQua?: 'xa' | 'ok';
  /** Chỉ hiện sẵn, không có nút Chạy. */
  tinh?: boolean;
  /** Lệnh rút gọn so với bài: những đoạn nguyên văn đã giữ lại (bộ kiểm đối chiếu). */
  suyTu?: string[];
  /** Hiện sau lần chạy thứ hai (hoặc ngay, khi `tinh`). */
  giaiThich?: string;
}
export interface KhoiMoXe { kieu: 'mo-xe'; muc: { ten: string; danhSo?: boolean; mau: ManhNghia[] | string; /** Ngôn ngữ của mẫu khi là mã nguồn. */ ma?: string; truong: ManhNghia[]; chuGiai?: { v: Mau; t: string }[] }[] }
export interface KhoiTruong { kieu: 'truong'; muc: ManhNghia[] }
export interface KhoiDem { kieu: 'dem'; tieuDe?: string; moTa?: string; nhom: { ten: string; ghiChu?: string; so: number }[] }
export interface BuocMoPhong { tu: string; den: string; nhan: string; ketQua?: 'duoc' | 'hong'; dong: string; nhanManh?: boolean; /** Dòng không có nguyên văn trong bài: những chuỗi của bài đã suy ra nó (bộ kiểm đối chiếu). */ suyTu?: string[] }
export interface KhoiBuoc {
  kieu: 'buoc';
  nut: { id: string; ten: string; phu?: string; dich?: boolean }[];
  buoc: BuocMoPhong[];
  /** Đếm các bước khớp điều kiện, hiện cạnh nút bấm ("Máy .88 sai 7 lần"). */
  dem?: { nhan: string; donVi?: string; tu?: string; ketQua?: 'duoc' | 'hong' };
  ketLuan?: string;
  /** Chữ trong ô nhật ký khi chưa chạy. */
  trong?: string;
}
export interface KhoiChu { kieu: 'chu'; tieuDe?: string; chu: string }
export type Khoi = KhoiLenh | KhoiMoXe | KhoiTruong | KhoiDem | KhoiBuoc | KhoiChu;
/** Một phần của trang: tiêu đề, câu dẫn, rồi các khối. */
export interface Phan { tieuDe: string; /** Tên ngắn trên hàng mục lục. */ nhan?: string; gioiThieu?: string; khoi: Khoi[] }

export interface HinhBai {
  url: string; url800?: string; rong: number; cao: number; alt: string; chuThich: string;
  /** Chỉ lưu, không trả ra API. */
  loiNhac?: string; bamMoTa?: string;
}
export interface CauHoiBai { hoi: string; dapAn: string[]; dung: number; vi: string }
export interface NoiLienTuong { cau: string; mau: string }

/** Phần soạn của một bài trong `content/lesson-preview/<khoá>.json`. Khoá trong JSON trùng tên cột. */
export interface BaiSoan {
  cauHoi?: string;
  namDuoc?: string[];
  khaiNiem?: { ten: string; nghia: string; v?: Mau }[];
  thucHanh?: { ten?: string; phut: number | null; de: string[]; dat: string | null };
  nguon?: { ten: string; deLam: string; url: string; trong?: boolean }[];
  chuyenThat?: { loai: 'hacker' | 'di-lam'; ten: string; chu: string }[];
  lienTuong?: { ten: string; chu: string };
  noiLienTuong?: { cau: NoiLienTuong[]; chuGiai?: { v: Mau; t: string }[] };
  moXe?: Phan;
  moPhong?: Phan;
  lenh?: Phan;
  cauHoi3?: CauHoiBai[];
  /** Bản tiếng Anh: chữ do chương trình của bài in ra bằng tiếng Việt đã được dịch — dòng dịch ⇒ dòng gốc (chỉ bộ kiểm đọc). */
  dichTu?: Record<string, string>;
}
export interface TepSoan { khoa: string; bai: Record<string, { trangThai: 'nhap' | 'da-soat'; vi?: BaiSoan; en?: BaiSoan }> }

export const COT_SOAN = ['cauHoi', 'namDuoc', 'khaiNiem', 'thucHanh', 'nguon', 'chuyenThat', 'lienTuong', 'noiLienTuong', 'moXe', 'moPhong', 'lenh', 'cauHoi3'] as const satisfies readonly Exclude<keyof BaiSoan, 'dichTu'>[];
/** Cột bộ rút ghi; có tên trong `soanTay` thì bỏ qua. */
export const COT_RUT = ['cauHoi', 'lienTuong', 'namDuoc', 'khaiNiem', 'thucHanh', 'nguon', 'chuyenThat', 'lenh', 'moXe', 'cauHoi3'] as const;
