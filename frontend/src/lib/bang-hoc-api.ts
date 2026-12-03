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
  nhip: { chuoiNgay: number; baiTuanNay: number; theoNgay: Array<{ ngay: string; so: number }>; soTay: number; tuKiemDat: number };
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

export interface SoTayBai { hieuGi: string; maChot: string; loiGap: string; capNhat: string | null }
export interface KetQuaCau { traLoi: string; dat: boolean; nhanXet: string }
export interface TuKiemBai {
  cauHoi: Array<{ cau: string; yChinh?: string }>;
  ketQua: KetQuaCau[] | null;
  datLuc: string | null;
}
export interface MucSoTay {
  lessonId: number; baiHoc: string; khoaSlug: string; khoa: string;
  hieuGi: string; maChot: string; loiGap: string; tuKiemDat: boolean; capNhat: string;
}

const d = <T,>(p: Promise<{ data: { data: T } }>) => p.then((r) => r.data.data);
/** AI ra câu / chấm có thể mất 20–60 giây; axios mặc định cắt ở 30. */
const AI = { timeout: 95_000 };

export const bangHocApi = {
  tai: () => d<BangHoc>(api.get('/bang-hoc')),
  soTay: (trang = 1) => d<{ tong: number; trang: number; soTrang: number; muc: MucSoTay[] }>(api.get('/bang-hoc/so-tay', { params: { trang } })),
  bai: (lessonId: number) => d<{ soTay: SoTayBai; tuKiem: TuKiemBai | null }>(api.get(`/bang-hoc/bai/${lessonId}`)),
  luuSoTay: (lessonId: number, b: { hieuGi: string; maChot: string; loiGap: string }) =>
    d<{ capNhat: string }>(api.put(`/bang-hoc/bai/${lessonId}/so-tay`, b)),
  taoCauHoi: (lessonId: number) => d<{ cauHoi: Array<{ cau: string }> }>(api.post(`/bang-hoc/bai/${lessonId}/tu-kiem/tao`, {}, AI)),
  cham: (lessonId: number, traLoi: string[]) =>
    d<{ cauHoi: Array<{ cau: string; yChinh: string }>; ketQua: KetQuaCau[]; datHet: boolean; datLuc: string | null }>(
      api.post(`/bang-hoc/bai/${lessonId}/tu-kiem/cham`, { traLoi }, AI)),
};
