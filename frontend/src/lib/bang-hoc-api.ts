/** Bảng học — client cho GET /api/v1/bang-hoc (khung: src/config/bangHoc.ts ở backend). */
import { api } from './api';

export type TrangThaiKhoa = 'khung' | 'dang-hoan-thien' | 'du';
export type VaiTro = 'chinh' | 'mo-rong' | 'de-sau';

export interface KhoaBangHoc {
  slug: string; title: string; courseCode: string | null; level: string; thumbnailUrl: string | null;
  vaiTro: VaiTro; ghiChu: string | null; trangThai: TrangThaiKhoa;
  tongBai: number; baiDangSoan: number; baiCoVideo: number;
  baiXong: number; hocGanNhat: string | null; thuTuLoTrinh: number | null;
}
export interface NhanhBangHoc { id: string; ten: string; moTa: string; giaiDoan: number; icon: string; khoa: KhoaBangHoc[] }
export interface NhomAcademy { id: string; ten: string; moTa: string; thuTu: number; khoa: KhoaBangHoc[]; thieu: string[] }
export interface DemTrangThai { du: number; dangHoanThien: number; khung: number }
export interface ChangTiengAnh {
  so: number; ten: string; thoiGian: string; mucTieu: string;
  moiNgay: Array<{ phut: number; viec: string; lienKet: string }>;
}

export interface BangHoc {
  homNay: {
    khoaChinh: KhoaBangHoc | null;
    baiKeTiep: { id: number; title: string; chuong: string } | null;
    dangHoc: KhoaBangHoc[];
    keTiep: KhoaBangHoc | null;
  };
  nhip: { chuoiNgay: number; baiTuanNay: number; theoNgay: Array<{ ngay: string; so: number }> };
  giaiDoan: Array<{ so: number; ten: string; thoiGian: string }>;
  nhanh: NhanhBangHoc[];
  academy: NhomAcademy[];
  tongKet: { courses: DemTrangThai; academy: DemTrangThai };
  tiengAnh: { tongMoiNgay: string; chang: ChangTiengAnh[]; moiTuan: string[] };
  cachHoc: {
    bonBuoc: Array<{ ten: string; phut: string; viec: string }>;
    luat: string[];
    moiTuan: string[];
  };
}

export const bangHocApi = {
  tai: () => api.get<{ data: BangHoc }>('/bang-hoc').then((r) => r.data.data),
};
