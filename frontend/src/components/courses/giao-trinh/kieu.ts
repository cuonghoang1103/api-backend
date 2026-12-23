/** Dữ liệu `GET /courses/:slug/bai/:bai/giao-trinh`. Trường mang HTML đều do máy chủ thoát và tô màu sẵn. */
export interface TruongRa { ten: string; nghia: string }
export interface KhoiLenhRa {
  kieu: 'lenh'; nhan?: string; sac?: 'xa' | 'ok'; chep: string; tinh: boolean; hien: string;
  /** Có dấu `$` trước lệnh. */
  nhac: boolean; ketQua: string[][]; giaiThich?: string;
}
export interface KhoiMoXeRa { kieu: 'mo-xe'; muc: { ten: string; danhSo: boolean; mau: string; truong: TruongRa[]; chuGiai?: string }[] }
export interface KhoiTruongRa { kieu: 'truong'; muc: TruongRa[] }
export interface KhoiDemRa { kieu: 'dem'; tieuDe?: string; moTa?: string; nhom: { ten: string; ghiChu?: string; so: number }[] }
export interface NutMoPhong { id: string; ten: string; phu?: string; dich?: boolean }
export interface BuocRa { tu: string; den: string; nhan: string; ketQua?: 'duoc' | 'hong'; nhanManh: boolean; dong: string }
export interface KhoiBuocRa {
  kieu: 'buoc'; nut: NutMoPhong[]; buoc: BuocRa[]; dem?: { nhan: string; donVi?: string; tu?: string; ketQua?: 'duoc' | 'hong' }; ketLuan?: string; trong?: string;
}
export interface KhoiChuRa { kieu: 'chu'; tieuDe?: string; chu: string }
export type KhoiRa = KhoiLenhRa | KhoiMoXeRa | KhoiTruongRa | KhoiDemRa | KhoiBuocRa | KhoiChuRa;
export interface PhanRa { tieuDe: string; nhan?: string; gioiThieu?: string; khoi: KhoiRa[] }
export interface BaiLienQuan { id: number; slug: string | null; ten: string }

export interface GiaoTrinhBai {
  id: number; slug: string | null; so: string | null; ten: string; tenPhu: string | null; videoGiay: number;
  khoa: { slug: string; ten: string }; chuong: string;
  /** Người đang xem có quyền học bài này. */
  xem: boolean;
  nenHocTruoc: BaiLienQuan[]; dungLaiO: BaiLienQuan[]; baiSau?: { so: string | null; slug: string | null; ten: string } | null;
  /** Bài liền trước / liền sau trong cả khoá (24/12/2026; app cũ không cần). */
  lienTruoc?: { slug: string; ten: string } | null; lienSau?: { slug: string; ten: string } | null;
  /** Số liệu cho luật lập chỉ mục (lib/seo/giaoTrinhSeo.ts). */
  seo?: { ten: string; chuong: string; loai: string; mienPhi: boolean; ban?: Partial<Record<'en' | 'vi', { soChu: number; dangSoan: boolean }>> };
  coNoiDung: boolean; ngonNgu: 'vi' | 'en'; moTa?: string;
  dangSoan?: boolean;
  khoaPhan?: string[];
  moDau?: string;
  lienTuong?: { ten: string; chu: string } | null;
  hinh?: { url: string; url800?: string; rong: number; cao: number; alt: string; chuThich: string } | null;
  noiLienTuong?: { cau: { cau: string; mau: string }[]; chuGiai?: string } | null;
  moXe?: PhanRa; moPhong?: PhanRa; lenh?: PhanRa;
  chuyenThat?: { loai: string; ten: string; chu: string }[];
  namDuoc?: string[];
  khaiNiem?: TruongRa[];
  cauHoi3?: { hoi: string; dapAn: string[]; dung: number; vi: string }[];
  thucHanh?: { ten?: string; phut: number | null; de: string[]; dat: string | null } | null;
  nguon?: { ten: string; deLam: string; url: string; trong?: boolean }[];
}
